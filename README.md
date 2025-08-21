# PG Admission Enquiry Form with Supabase

This project is a PG Admission Enquiry Form that integrates with Supabase for data storage and management.

## 🚀 Features

- **Modern Form Design**: Clean, responsive form with validation
- **Supabase Integration**: Real-time database operations
- **Token Generation**: Automatic token number generation for each enquiry
- **Form Validation**: Client-side validation with error handling
- **Responsive UI**: Works on all device sizes

## 🔧 Supabase Configuration

Your Supabase project is already configured with the following credentials:

- **Project URL**: `https://danfcilutplomwluegll.supabase.co`
- **Anonymous Key**: Configured for frontend use
- **Service Role Key**: Available for admin operations (keep secure!)

### Configuration Files

- `supabase-config.js` - Centralized Supabase configuration
- `script.js` - Main application logic with Supabase integration
- `index.html` - Form interface

## 📋 Database Schema

The form expects a table named `admission_enquiries` with the following structure:

```sql
CREATE TABLE admission_enquiries (
  id SERIAL PRIMARY KEY,
  token_number VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'NEW',
  enquiry_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  student_name VARCHAR(255) NOT NULL,
  student_email VARCHAR(255) NOT NULL,
  father_name VARCHAR(255),
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🚀 Getting Started

1. **Open the main form**: Open `index.html` in your browser
2. **Test the connection**: Use `test-connection.html` to verify Supabase connectivity
3. **Submit forms**: Fill out and submit the admission enquiry form

## 🧪 Testing

Use `test-connection.html` to test:

- ✅ Supabase connection
- ✅ Table access permissions
- ✅ Data insertion capabilities

## 📁 File Structure

```
pg_form/
├── index.html              # Main form interface
├── script.js               # Application logic & Supabase integration
├── styles.css              # Form styling
├── supabase-config.js      # Supabase configuration
├── test-connection.html    # Connection testing tool
├── logo3.jpg               # Institute logo
└── README.md               # This file
```

## 🔒 Security Notes

- **Anonymous Key**: Safe to use in frontend code (public)
- **Service Role Key**: Keep secure, use only for admin operations
- **Row Level Security**: Consider implementing RLS policies in Supabase

## 🛠️ Customization

### Adding New Fields

1. Add the field to `index.html`
2. Update the form validation in `script.js`
3. Ensure the database table has corresponding columns

### Changing Database Table

Update the `tableName` in `supabase-config.js`:

```javascript
tableName: 'your_new_table_name'
```

## 📞 Support

If you encounter issues:

1. Check the browser console for error messages
2. Use `test-connection.html` to verify connectivity
3. Verify your Supabase project settings and permissions

## 🔄 Updates

The form automatically:
- Generates unique token numbers
- Sets submission timestamps
- Handles validation errors
- Provides user feedback

---

**Note**: This form is designed for educational institutions and includes comprehensive validation for admission enquiries. 