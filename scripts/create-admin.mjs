import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://lohjempwruxyqqxmyzpt.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvaGplbXB3cnV4eXFxeG15enB0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjU3MzYyNSwiZXhwIjoyMDg4MTQ5NjI1fQ.P4VaIFlhHS7t2sLSZFfc4SX6orgYNYgIDFQXlPPWKhI'
)

const { data, error } = await supabase.auth.admin.createUser({
  email: 'admin@fitness.com',
  password: 'Admin123!',
  email_confirm: true,
  user_metadata: {
    full_name: 'Адміністратор',
    role: 'admin'
  }
})

if (error) {
  console.error('Помилка:', error.message)
} else {
  console.log('Адмін створений, id:', data.user.id)
}
