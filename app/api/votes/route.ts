import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, handleSupabaseError } from '@/lib/supabase';
import { validateCreateVote, getValidationErrorMessage } from '@/lib/validations';
import { generateId } from '@/lib/utils';
import { z } from 'zod';

// POST /api/votes - Create or toggle a vote
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = validateCreateVote(body);
    const { feedbackId, userId } = validatedData;
    
    // Check if feedback exists
    const { data: feedback, error: feedbackError } = await supabaseAdmin
      .from('feedback')
      .select('feedback_id, upvotes')
      .eq('feedback_id', feedbackId)
      .single();
    
    if (feedbackError) {
      console.error('Error fetching feedback:', feedbackError);
      
      if (feedbackError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Feedback not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: handleSupabaseError(feedbackError) },
        { status: 500 }
      );
    }
    
    // Check if user has already voted
    const { data: existingVote, error: voteCheckError } = await supabaseAdmin
      .from('votes')
      .select('vote_id')
      .eq('feedback_id', feedbackId)
      .eq('user_id', userId)
      .single();
    
    if (voteCheckError && voteCheckError.code !== 'PGRST116') {
      console.error('Error checking existing vote:', voteCheckError);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(voteCheckError) },
        { status: 500 }
      );
    }
    
    let newUpvoteCount: number;
    let action: 'added' | 'removed';
    
    if (existingVote) {
      // User has already voted, remove the vote
      const { error: deleteError } = await supabaseAdmin
        .from('votes')
        .delete()
        .eq('vote_id', existingVote.vote_id);
      
      if (deleteError) {
        console.error('Error removing vote:', deleteError);
        return NextResponse.json(
          { success: false, error: handleSupabaseError(deleteError) },
          { status: 500 }
        );
      }
      
      newUpvoteCount = Math.max(0, feedback.upvotes - 1);
      action = 'removed';
    } else {
      // User hasn't voted, add the vote
      const voteData = {
        vote_id: 'vote_' + generateId(),
        feedback_id: feedbackId,
        user_id: userId,
      };
      
      const { error: insertError } = await supabaseAdmin
        .from('votes')
        .insert(voteData);
      
      if (insertError) {
        console.error('Error adding vote:', insertError);
        return NextResponse.json(
          { success: false, error: handleSupabaseError(insertError) },
          { status: 500 }
        );
      }
      
      newUpvoteCount = feedback.upvotes + 1;
      action = 'added';
    }
    
    // Update feedback upvote count
    const { data: updatedFeedback, error: updateError } = await supabaseAdmin
      .from('feedback')
      .update({ 
        upvotes: newUpvoteCount,
        updated_at: new Date().toISOString()
      })
      .eq('feedback_id', feedbackId)
      .select(`
        *,
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `)
      .single();
    
    if (updateError) {
      console.error('Error updating feedback upvote count:', updateError);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(updateError) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: {
        feedback: updatedFeedback,
        action,
        upvotes: newUpvoteCount,
      },
      message: `Vote ${action} successfully`,
    });
  } catch (error) {
    console.error('Error in POST /api/votes:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: getValidationErrorMessage(error) },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/votes - Get votes for a specific feedback or user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const feedbackId = searchParams.get('feedbackId');
    const userId = searchParams.get('userId');
    
    if (!feedbackId && !userId) {
      return NextResponse.json(
        { success: false, error: 'Either feedbackId or userId is required' },
        { status: 400 }
      );
    }
    
    let query = supabaseAdmin
      .from('votes')
      .select(`
        *,
        feedback:feedback(feedback_id, title, upvotes),
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `);
    
    if (feedbackId) {
      query = query.eq('feedback_id', feedbackId);
    }
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { data: votes, error } = await query.order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching votes:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: votes,
    });
  } catch (error) {
    console.error('Error in GET /api/votes:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
