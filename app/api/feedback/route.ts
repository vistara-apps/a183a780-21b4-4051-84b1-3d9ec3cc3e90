import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, handleSupabaseError } from '@/lib/supabase';
import { validateCreateFeedback, validateFeedbackQuery, getValidationErrorMessage } from '@/lib/validations';
import { generateId } from '@/lib/utils';
import { z } from 'zod';

// GET /api/feedback - Get all feedback with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    
    // Validate query parameters
    const { page, limit, sortBy, sortOrder, search, userId } = validateFeedbackQuery(queryParams);
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit;
    
    // Build the query
    let query = supabaseAdmin
      .from('feedback')
      .select(`
        *,
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `, { count: 'exact' });
    
    // Apply filters
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    // Apply sorting
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });
    
    // Apply pagination
    query = query.range(offset, offset + limit - 1);
    
    const { data: feedback, error, count } = await query;
    
    if (error) {
      console.error('Error fetching feedback:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    // Calculate pagination info
    const total = count || 0;
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;
    
    return NextResponse.json({
      success: true,
      data: feedback,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    });
  } catch (error) {
    console.error('Error in GET /api/feedback:', error);
    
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

// POST /api/feedback - Create new feedback
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = validateCreateFeedback(body);
    
    // For now, we'll use a mock user ID. In production, this would come from authentication
    const mockUserId = 'user_' + generateId();
    
    // Create user if not exists (mock implementation)
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('user_id')
      .eq('user_id', mockUserId)
      .single();
    
    if (!existingUser) {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .insert({
          user_id: mockUserId,
          farcaster_id: 'mock_fid_' + generateId(),
          display_name: 'Anonymous User',
          avatar_url: null,
        });
      
      if (userError) {
        console.error('Error creating user:', userError);
        return NextResponse.json(
          { success: false, error: handleSupabaseError(userError) },
          { status: 500 }
        );
      }
    }
    
    // Create feedback
    const feedbackData = {
      feedback_id: 'feedback_' + generateId(),
      user_id: mockUserId,
      title: validatedData.title,
      description: validatedData.description,
      proposed_solution: validatedData.proposedSolution,
      impact: validatedData.impact,
      upvotes: 0,
      cast_hash: null, // Will be set when posted to Farcaster
    };
    
    const { data: feedback, error } = await supabaseAdmin
      .from('feedback')
      .insert(feedbackData)
      .select(`
        *,
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `)
      .single();
    
    if (error) {
      console.error('Error creating feedback:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    // TODO: Post to Farcaster using Neynar API
    // This would require user authentication and signer setup
    
    return NextResponse.json({
      success: true,
      data: feedback,
      message: 'Feedback created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/feedback:', error);
    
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
