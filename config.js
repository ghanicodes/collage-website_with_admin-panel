const supabaseUrl = 'https://qgjidhmfrqbeemidpdaq.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnamlkaG1mcnFiZWVtaWRwZGFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyMzUyMDcsImV4cCI6MjA3MDgxMTIwN30.A6IyM9smhfBdHGGByQPuiAh-FcK5pBZRlcboVibOmrM'
export const client = supabase.createClient(supabaseUrl, supabaseKey)
console.log(client);
