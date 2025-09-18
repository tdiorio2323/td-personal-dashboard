# TD Studios Personal Dashboard

A professional dashboard application with comprehensive client management features, built for creative professionals and agencies.

## Features

### 📊 Core Dashboard
- **File Manager** - Upload and organize project files
- **Task Management** - Track todos with priority levels
- **Quick Notes** - Auto-saving notepad with localStorage
- **System Monitor** - Real-time resource monitoring
- **Calendar** - Interactive monthly calendar
- **Activity Feed** - Live activity tracking

### 👥 Client Management
- **Client Profiles** - Store complete client information
- **File Storage** - Upload and organize client assets (logos, documents, etc.)
- **Project Tracking** - Manage multiple projects per client with status tracking
- **Contact Information** - Email, phone, website, and industry details
- **Notes System** - Client preferences and special requirements

### 💾 Data Management
- **Export/Import** - Backup and restore all dashboard data
- **localStorage** - Automatic data persistence
- **JSON Format** - Easy data portability

## Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Variables
- **Storage**: Browser localStorage API
- **Icons**: Unicode emojis for universal compatibility
- **Fonts**: Google Fonts (JetBrains Mono, Inter)

## Getting Started

### Local Development
```bash
# Clone the repository
git clone https://github.com/tylerdiorio/td-personal-dashboard.git

# Navigate to project
cd td-personal-dashboard

# Install dependencies (optional)
npm install

# Start development server
npm run dev
```

### Direct Usage
Simply open `index.html` in any modern web browser - no build process required!

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Deploy automatically - no configuration needed
3. Static site optimization included

### Other Platforms
Works with any static hosting service:
- Netlify
- GitHub Pages
- Firebase Hosting
- AWS S3

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Data Storage

All data is stored locally in your browser's localStorage:
- Tasks and notes persist between sessions
- Client information saved automatically
- Use export feature for backups

## Client Management Features

### Client Profiles
- Complete contact information
- Company details and industry
- Custom notes and preferences
- Auto-generated initials for avatars

### File Management
- Upload multiple file types
- Organize with folders
- File type detection and icons
- Size and date tracking

### Project Tracking
- Multiple projects per client
- Status management (pending, active, completed)
- Deadline tracking
- Project descriptions

## Customization

### Themes
The dashboard uses CSS variables for easy theming:
```css
:root {
    --primary-cyan: #00d4ff;
    --primary-orange: #ff6b35;
    --success-green: #00ff88;
    /* ... */
}
```

### Adding Components
Components follow a modular structure - see existing components for patterns.

## Security Notes

- All data stored locally (no server)
- No external API calls
- Client-side only operation
- Export backups for data safety

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Author

**Tyler Diorio - TD Studios**
- Portfolio: [TD Studios](https://tdstudios.com)
- GitHub: [@tylerdiorio](https://github.com/tylerdiorio)

## Version History

- **v1.0.0** - Initial release with full client management
  - Core dashboard functionality
  - Complete client management system
  - Export/import capabilities
  - Mobile responsive design

---

Built with ❤️ for creative professionals who need better client organization.