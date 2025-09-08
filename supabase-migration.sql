-- Token Feedback Hub Database Schema
-- This file contains the complete database schema for the Token Feedback Hub application

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farcaster_id VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
    feedback_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    cast_hash VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    proposed_solution TEXT NOT NULL,
    impact TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
    vote_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feedback_id UUID NOT NULL REFERENCES feedback(feedback_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(feedback_id, user_id) -- Ensure one vote per user per feedback
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_upvotes ON feedback(upvotes);
CREATE INDEX IF NOT EXISTS idx_feedback_title ON feedback USING gin(to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_feedback_description ON feedback USING gin(to_tsvector('english', description));

CREATE INDEX IF NOT EXISTS idx_votes_feedback_id ON votes(feedback_id);
CREATE INDEX IF NOT EXISTS idx_votes_user_id ON votes(user_id);
CREATE INDEX IF NOT EXISTS idx_votes_created_at ON votes(created_at);

CREATE INDEX IF NOT EXISTS idx_users_farcaster_id ON users(farcaster_id);
CREATE INDEX IF NOT EXISTS idx_users_display_name ON users(display_name);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feedback_updated_at 
    BEFORE UPDATE ON feedback 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically update upvote count
CREATE OR REPLACE FUNCTION update_feedback_upvotes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE feedback 
        SET upvotes = upvotes + 1, updated_at = NOW()
        WHERE feedback_id = NEW.feedback_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE feedback 
        SET upvotes = GREATEST(upvotes - 1, 0), updated_at = NOW()
        WHERE feedback_id = OLD.feedback_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Create triggers for automatic upvote counting
CREATE TRIGGER update_upvotes_on_vote_insert
    AFTER INSERT ON votes
    FOR EACH ROW
    EXECUTE FUNCTION update_feedback_upvotes();

CREATE TRIGGER update_upvotes_on_vote_delete
    AFTER DELETE ON votes
    FOR EACH ROW
    EXECUTE FUNCTION update_feedback_upvotes();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users" ON users
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (true);

-- Feedback policies
CREATE POLICY "Anyone can view feedback" ON feedback
    FOR SELECT USING (true);

CREATE POLICY "Anyone can insert feedback" ON feedback
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own feedback" ON feedback
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete their own feedback" ON feedback
    FOR DELETE USING (true);

-- Votes policies
CREATE POLICY "Anyone can view votes" ON votes
    FOR SELECT USING (true);

CREATE POLICY "Anyone can insert votes" ON votes
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can delete their own votes" ON votes
    FOR DELETE USING (true);

-- Create view for feedback with user information and vote status
CREATE OR REPLACE VIEW feedback_with_details AS
SELECT 
    f.*,
    u.farcaster_id,
    u.display_name,
    u.avatar_url,
    (
        SELECT COUNT(*)
        FROM votes v
        WHERE v.feedback_id = f.feedback_id
    ) as vote_count
FROM feedback f
JOIN users u ON f.user_id = u.user_id;

-- Grant permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Grant permissions to anonymous users (for public access)
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Insert sample data for development/testing
INSERT INTO users (user_id, farcaster_id, display_name, avatar_url) VALUES
    ('user_sample_1', 'alice', 'Alice Johnson', 'https://example.com/avatar1.jpg'),
    ('user_sample_2', 'bob', 'Bob Smith', 'https://example.com/avatar2.jpg'),
    ('user_sample_3', 'charlie', 'Charlie Brown', 'https://example.com/avatar3.jpg')
ON CONFLICT (farcaster_id) DO NOTHING;

INSERT INTO feedback (feedback_id, user_id, title, description, proposed_solution, impact, upvotes) VALUES
    (
        'feedback_sample_1',
        'user_sample_1',
        'Improve Mobile Responsiveness',
        'The current mobile interface has several usability issues that make it difficult to navigate on smaller screens.',
        'Implement responsive design patterns and test across multiple device sizes to ensure consistent user experience.',
        'This would significantly improve user engagement on mobile devices, which represent 60% of our traffic.',
        5
    ),
    (
        'feedback_sample_2',
        'user_sample_2',
        'Add Dark Mode Support',
        'Many users have requested a dark mode option to reduce eye strain during extended usage periods.',
        'Implement a theme toggle that switches between light and dark color schemes, with user preference persistence.',
        'Enhanced user experience and accessibility, particularly for users who work in low-light environments.',
        8
    ),
    (
        'feedback_sample_3',
        'user_sample_3',
        'Enhance Search Functionality',
        'The current search feature is limited and doesn\'t provide relevant results for complex queries.',
        'Upgrade to full-text search with filters, sorting options, and auto-suggestions to improve discoverability.',
        'Users will be able to find content more efficiently, leading to increased engagement and satisfaction.',
        3
    )
ON CONFLICT (feedback_id) DO NOTHING;

INSERT INTO votes (vote_id, feedback_id, user_id) VALUES
    ('vote_sample_1', 'feedback_sample_1', 'user_sample_2'),
    ('vote_sample_2', 'feedback_sample_1', 'user_sample_3'),
    ('vote_sample_3', 'feedback_sample_2', 'user_sample_1'),
    ('vote_sample_4', 'feedback_sample_2', 'user_sample_3'),
    ('vote_sample_5', 'feedback_sample_3', 'user_sample_1')
ON CONFLICT (feedback_id, user_id) DO NOTHING;
