import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, handleSupabaseError } from '@/lib/supabase';
import { validateCreateUser, validateUserQuery, getValidationErrorMessage } from '@/lib/validations';
import { generateId } from '@/lib/utils';
import { NeynarAPI } from '@/lib/neynar';
import { z } from 'zod';

// GET /api/users - Get all users with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    
    // Validate query parameters
    const { page, limit, search } = validateUserQuery(queryParams);
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit;
    
    // Build the query
    let query = supabaseAdmin
      .from('users')
      .select('*', { count: 'exact' });
    
    // Apply search filter
    if (search) {
      query = query.or(`display_name.ilike.%${search}%,farcaster_id.ilike.%${search}%`);
    }
    
    // Apply pagination
    query = query.range(offset, offset + limit - 1);
    
    const { data: users, error, count } = await query.order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching users:', error);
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
      data: users,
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
    console.error('Error in GET /api/users:', error);
    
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

// POST /api/users - Create new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = validateCreateUser(body);
    
    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('users')
      .select('user_id')
      .eq('farcaster_id', validatedData.farcasterId)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing user:', checkError);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(checkError) },
        { status: 500 }
      );
    }
    
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'User with this Farcaster ID already exists' },
        { status: 409 }
      );
    }
    
    // Try to fetch additional user data from Neynar if available
    let enrichedUserData = {
      user_id: 'user_' + generateId(),
      farcaster_id: validatedData.farcasterId,
      display_name: validatedData.displayName,
      avatar_url: validatedData.avatarUrl || null,
    };
    
    try {
      // Try to get user data from Farcaster via Neynar
      const farcasterUser = await NeynarAPI.getUserByUsername(validatedData.farcasterId);
      if (farcasterUser) {
        enrichedUserData = {
          ...enrichedUserData,
          display_name: farcasterUser.display_name || validatedData.displayName,
          avatar_url: farcasterUser.pfp_url || validatedData.avatarUrl || null,
        };
      }
    } catch (neynarError) {
      console.warn('Could not fetch user data from Neynar:', neynarError);
      // Continue with provided data
    }
    
    // Create user
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert(enrichedUserData)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating user:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: user,
      message: 'User created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/users:', error);
    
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
