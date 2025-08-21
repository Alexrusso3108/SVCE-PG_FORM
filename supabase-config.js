// Supabase Configuration
const SUPABASE_CONFIG = {
  // Your Supabase project URL
  url: 'https://danfcilutplomwluegll.supabase.co',
  
  // Anonymous key (public, safe for frontend)
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhbmZjaWx1dHBsb213bHVlZ2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2ODI2MjEsImV4cCI6MjA2NDI1ODYyMX0.T6mS6KvKrs1LgrVZStYtfUo4QUYg-TLxu4S7dp9BVSw',
  
  // Service role key (private, for admin operations - keep secure!)
  serviceRoleKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhbmZjaWx1dHBsb213bHVlZ2xsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0ODY4MjYyMSwiZXhwIjoyMDY0MjU4NjIxfQ.fBN83JvkF499EXue4ypdh6jERZ9_rUxCwx6UYNMKiDo',
  
  // Database table name
  tableName: 'admission_enquiries',
  
  // API settings
  api: {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SUPABASE_CONFIG;
} else {
  window.SUPABASE_CONFIG = SUPABASE_CONFIG;
} 