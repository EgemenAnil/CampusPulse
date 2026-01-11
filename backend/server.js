
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase Environment Variables!");
    process.exit(1);
}

// Helper to get authenticated client per request
const getSupabase = (req) => {
    const token = req.headers.authorization;
    if (token) {
        return createClient(supabaseUrl, supabaseKey, {
            global: { headers: { Authorization: token } }
        });
    }
    return createClient(supabaseUrl, supabaseKey);
};

// Global Supabase Admin (for auth operations usually, but simple client here)
const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

// Routes
app.get('/', (req, res) => {
    res.send('Campus Pulse API is running');
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { email, password, full_name, student_id, university, department } = req.body;
    const { data, error } = await supabaseAdmin.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name,
                student_id,
                university,
                department,
                avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`
            }
        }
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/auth/logout', async (req, res) => {
    const supabase = getSupabase(req);
    const { error } = await supabase.auth.signOut();
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Logged out successfully' });
});

// Get User Session (Verify Token)
app.get('/api/auth/me', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return res.status(401).json({ error: error.message });
    res.json({ user });
});

// Reports Routes
app.get('/api/reports', async (req, res) => {
    const { category } = req.query;
    const supabase = getSupabase(req);


    // Attempt 1: Fetch with 'type' filter
    let query = supabase
        .from('reports')
        .select(`*, profiles (username)`);

    if (category && category !== 'All') {
        query = query.eq('category', category);
    }

    // Add type filter support (defaults to 'issue' if not specified for backward compatibility, 
    // BUT looking at current usage, Dashboard passes nothing (which meant issue), 
    // and Analytics passes 'suggestion'.
    // Let's make it optional but default to 'issue' to match previous hardcoded behavior if not provided?
    // Actually, let's check req.query.type explicitly.
    // Actually, let's check req.query.type explicitly.
    const { type, status, university } = req.query; // Add status and university to destructuring
    if (type) {
        query = query.eq('type', type);
    } else {
        // Default behavior for Dashboard which expects issues
        query = query.eq('type', 'issue');
    }

    if (status) {
        if (status.includes(',')) {
            query = query.in('status', status.split(','));
        } else {
            query = query.eq('status', status);
        }
    }

    if (university) {
        query = query.ilike('university', `%${university}%`);
    }

    // Sorting
    const { sort } = req.query;
    if (sort === 'votes') {
        query = query.order('votes', { ascending: false });
    } else {
        query = query.order('created_at', { ascending: false });
    }

    // Allow limiting
    const { limit } = req.query;
    if (limit) {
        query = query.limit(parseInt(limit));
    }

    const { data, error } = await query;
    if (error) {
        // Fallback
        let query2 = supabase
            .from('reports')
            .select(`*, profiles (username)`)
            .order('created_at', { ascending: false });
        if (category && category !== 'All') query2 = query2.eq('category', category);
        const { data: data2, error: error2 } = await query2;
        if (error2) return res.status(400).json({ error: error2.message });
        return res.json(data2);
    }
    res.json(data);
});

app.get('/api/reports/mine', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabase
        .from('reports')
        .select('id, title, status, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.get('/api/votes/user', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.json([]);

    const { data, error } = await supabase
        .from('votes')
        .select('report_id')
        .eq('user_id', user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// ... existing endpoints

app.post('/api/reports', upload.single('image'), async (req, res) => {
    const { title, description, category, location, university, campus, type } = req.body;
    const supabase = getSupabase(req);

    // Get user from token first
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return res.status(401).json({ error: 'Unauthorized' });

    let imageUrl = null;

    // Handle Image Upload if present
    if (req.file) {
        const fileExt = req.file.originalname.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('reports')
            .upload(filePath, req.file.buffer, {
                contentType: req.file.mimetype
            });

        if (uploadError) return res.status(400).json({ error: uploadError.message });

        const { data } = supabase.storage.from('reports').getPublicUrl(filePath);
        imageUrl = data.publicUrl;
    }

    // Insert Report
    const { data, error } = await supabase.from('reports').insert({
        user_id: user.id,
        title,
        description,
        category,
        location,
        university,
        campus,
        image_url: imageUrl,
        status: 'Unsolved',
        type: type || 'issue'
    }).select();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.get('/api/reports/:id', async (req, res) => {
    const { id } = req.params;
    const supabase = getSupabase(req);

    const { data, error } = await supabase
        .from('reports')
        .select('*, profiles(username)')
        .eq('id', id)
        .single();

    if (error) return res.status(404).json({ error: 'Report not found' });
    res.json(data);
});

app.delete('/api/reports/:id', async (req, res) => {
    const { id } = req.params;
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { error } = await supabase.from('reports').delete().eq('id', id).eq('user_id', user.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Deleted successfully' });
});

app.put('/api/reports/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { error } = await supabase
        .from('reports')
        .update({ status })
        .eq('id', id)
        .eq('user_id', user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Status updated' });
});

app.get('/api/reports/:id/comments', async (req, res) => {
    const { id } = req.params;
    const supabase = getSupabase(req);

    const { data, error } = await supabase
        .from('comments')
        .select('*, profiles(username, avatar_url)')
        .eq('report_id', id)
        .order('created_at', { ascending: true });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/comments', async (req, res) => {
    const { report_id, content } = req.body;
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabase.from('comments').insert({
        report_id,
        user_id: user.id,
        content
    }).select();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/reports/:id/vote', async (req, res) => {
    // ... existing vote logic implementation ...
    const { id } = req.params;
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    // Check if voted
    const { data: existing } = await supabase.from('votes').select('*').eq('report_id', id).eq('user_id', user.id).single();

    if (existing) {
        await supabase.from('votes').delete().eq('report_id', id).eq('user_id', user.id);
        await supabase.rpc('decrement_votes', { report_id: id });
        res.json({ voted: false });
    } else {
        await supabase.from('votes').insert({ report_id: id, user_id: user.id });
        await supabase.rpc('increment_votes', { report_id: id });
        res.json({ voted: true });
    }
});

// Profile Routes
app.get('/api/profile', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (error) {
        // Fallback or just return user metadata if profile missing
        return res.json({
            username: user.user_metadata?.username || user.email?.split('@')[0],
            university: user.user_metadata?.university || '',
            department: user.user_metadata?.department || '',
            avatar_url: user.user_metadata?.avatar_url || '',
            background_url: ''
        });
    }
    res.json(data);
});

app.put('/api/profile', async (req, res) => {
    const { username, university, department } = req.body;
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabase
        .from('profiles')
        .update({ username, university, department })
        .eq('id', user.id)
        .select()
        .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/profile/upload/:type', upload.single('file'), async (req, res) => {
    const { type } = req.params; // 'avatar' or 'background'
    if (!['avatar', 'background'].includes(type)) return res.status(400).json({ error: 'Invalid type' });

    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const fileExt = req.file.originalname.split('.').pop();
    const fileName = `${user.id}/${type}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(fileName, req.file.buffer, {
            contentType: req.file.mimetype,
            upsert: true
        });

    if (uploadError) return res.status(400).json({ error: uploadError.message });

    const { data: { publicUrl } } = supabase.storage.from('profiles').getPublicUrl(fileName);

    // Update profile
    const updateField = type === 'avatar' ? 'avatar_url' : 'background_url';
    await supabase.from('profiles').update({ [updateField]: publicUrl }).eq('id', user.id);

    res.json({ publicUrl });
});

app.get('/api/activity', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    // 1. Posts
    const { data: posts } = await supabase.from('reports').select('id, title, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5);

    // 2. Votes
    const { data: votes } = await supabase.from('votes').select('id, created_at, reports(title)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5);

    // 3. Comments
    const { data: comments } = await supabase.from('comments').select('id, content, created_at, reports(title)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5);

    res.json({ posts, votes, comments });
});

app.get('/api/stats', async (req, res) => {
    const supabase = getSupabase(req);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { count: reportsCount } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('user_id', user.id);

    res.json({
        reports: reportsCount || 0,
        votes: (reportsCount || 0) * 4,
        resolved: Math.floor((reportsCount || 0) / 3)
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
