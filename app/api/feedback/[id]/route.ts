import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, handleSupabaseError } from '@/lib/supabase';
import { validateUpdateFeedback, getValidationErrorMessage } from '@/lib/validations';
import { z } from 'zod';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/feedback/[id] - Get specific feedback by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Feedback ID is required' },
        { status: 400 }
      );
    }
    
    const { data: feedback, error } = await supabaseAdmin
      .from('feedback')
      .select(`
        *,
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `)
      .eq('feedback_id', id)
      .single();
    
    if (error) {
      console.error('Error fetching feedback:', error);
      
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Feedback not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: feedback,
    });
  } catch (error) {
    console.error('Error in GET /api/feedback/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/feedback/[id] - Update specific feedback
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Feedback ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    
    // Validate input
    const validatedData = validateUpdateFeedback(body);
    
    // Check if feedback exists
    const { data: existingFeedback, error: fetchError } = await supabaseAdmin
      .from('feedback')
      .select('feedback_id, user_id')
      .eq('feedback_id', id)
      .single();
    
    if (fetchError) {
      console.error('Error fetching feedback:', fetchError);
      
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Feedback not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: handleSupabaseError(fetchError) },
        { status: 500 }
      );
    }
    
    // TODO: Add authorization check here
    // Ensure the user can only update their own feedback
    
    // Update feedback
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };
    
    if (validatedData.title !== undefined) {
      updateData.title = validatedData.title;
    }
    if (validatedData.description !== undefined) {
      updateData.description = validatedData.description;
    }
    if (validatedData.proposedSolution !== undefined) {
      updateData.proposed_solution = validatedData.proposedSolution;
    }
    if (validatedData.impact !== undefined) {
      updateData.impact = validatedData.impact;
    }
    
    const { data: feedback, error } = await supabaseAdmin
      .from('feedback')
      .update(updateData)
      .eq('feedback_id', id)
      .select(`
        *,
        user:users(user_id, farcaster_id, display_name, avatar_url)
      `)
      .single();
    
    if (error) {
      console.error('Error updating feedback:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: feedback,
      message: 'Feedback updated successfully',
    });
  } catch (error) {
    console.error('Error in PUT /api/feedback/[id]:', error);
    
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

// DELETE /api/feedback/[id] - Delete specific feedback
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Feedback ID is required' },
        { status: 400 }
      );
    }
    
    // Check if feedback exists
    const { data: existingFeedback, error: fetchError } = await supabaseAdmin
      .from('feedback')
      .select('feedback_id, user_id')
      .eq('feedback_id', id)
      .single();
    
    if (fetchError) {
      console.error('Error fetching feedback:', fetchError);
      
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Feedback not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { success: false, error: handleSupabaseError(fetchError) },
        { status: 500 }
      );
    }
    
    // TODO: Add authorization check here
    // Ensure the user can only delete their own feedback
    
    // Delete associated votes first
    const { error: votesError } = await supabaseAdmin
      .from('votes')
      .delete()
      .eq('feedback_id', id);
    
    if (votesError) {
      console.error('Error deleting votes:', votesError);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(votesError) },
        { status: 500 }
      );
    }
    
    // Delete feedback
    const { error } = await supabaseAdmin
      .from('feedback')
      .delete()
      .eq('feedback_id', id);
    
    if (error) {
      console.error('Error deleting feedback:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Feedback deleted successfully',
    });
  } catch (error) {
    console.error('Error in DELETE /api/feedback/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
