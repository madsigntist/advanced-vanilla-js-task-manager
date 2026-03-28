# Advanced Vanilla JS Task Manager

A feature-rich, vanilla JavaScript task management application with advanced functionality including priorities, due dates, reminders, and drag-and-drop reordering.

## Features

### ✨ Core Functionality
- **Add, Edit, Delete Tasks** - Full CRUD operations with double-click editing
- **Mark Complete/Incomplete** - Toggle task completion status
- **Persistent Storage** - All tasks saved to browser localStorage
- **Real-time Task Counters** - Track total, active, and completed tasks

### 🎯 Advanced Features
- **Priority Levels** - Assign Low, Medium, or High priority to tasks (click badges to cycle)
- **Due Dates & Times** - Set specific due dates with overdue detection
- **Smart Reminders** - Browser notifications (5min, 15min, 30min, 1hr before due time)
- **Search & Filter** - Find tasks quickly with real-time search highlighting
- **Drag & Drop Reordering** - Reorganize tasks by dragging
- **Import/Export** - Backup and restore tasks via JSON files
- **Theme Toggle** - Switch between light and dark modes
- **Overdue Detection** - Visual indicators for overdue tasks

### 🏷️ Task Organization
- **Filter by Status** - View All, Active, or Completed tasks
- **Priority Indicators** - Color-coded priority badges
- **Timestamps** - Track creation and last edit times
- **Search Highlighting** - Matched terms highlighted in search results

## Getting Started

### Prerequisites
- Modern web browser with JavaScript enabled
- No additional dependencies or build tools required

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/madsigntist/advanced-vanilla-js-task-manager.git
   ```
2. Navigate to the project directory:
   ```bash
   cd advanced-vanilla-js-task-manager
   ```
3. Open `index.html` in your web browser

### Testing the Import Feature
This project includes a `tasks.json` file with sample tasks for testing the import functionality:

1. Open the application in your browser
2. Click the **"Import Tasks"** button
3. Select the included `tasks.json` file
4. The sample tasks will be loaded into the application

The sample data includes various tasks with different priorities and timestamps to demonstrate all features.

## Usage Guide

### Adding Tasks
1. Enter task description in the input field
2. Select priority level (Low/Medium/High)
3. Optionally set a due date and time
4. Choose reminder timing (at due time, or 5min/15min/30min/1hr before)
5. Click **"Add Task"**

### Managing Tasks
- **Complete/Uncomplete**: Click the ✔ button
- **Delete**: Click the 🗑 button
- **Edit**: Double-click on the task text
- **Change Priority**: Click on the priority badge to cycle through levels
- **Reorder**: Drag and drop tasks to rearrange

### Reminders & Notifications
1. Click **"Enable Reminders"** to request browser notification permission
2. Set due dates and reminder timing when creating tasks
3. Receive browser notifications based on your reminder settings

### Import/Export
- **Export**: Click **"Export Tasks"** to download your tasks as JSON
- **Import**: Click **"Import Tasks"** and select a previously exported JSON file

### Search & Filtering
- Use the search box to find tasks by keywords (with highlighting)
- Filter by status: All, Active, or Completed tasks
- Clear completed tasks with the **"Clear Completed"** button

## File Structure
```
todo-list-app/
├── index.html          # Main HTML structure
├── script.js           # Application logic and functionality  
├── styles.css          # Styling with light/dark theme support
├── tasks.json          # Sample tasks for testing import feature
└── README.md           # This documentation
```

## Browser Support
- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

**Note**: Browser notifications require HTTPS in production environments.

## Technical Details

### Local Storage Schema
Tasks are stored in `localStorage` with the following structure:
```javascript
{
  text: string,
  completed: boolean,
  createdAt: string (ISO),
  updatedAt: string (ISO) | null,
  priority: 'low' | 'medium' | 'high',
  dueAt: string (ISO) | null,
  reminderMinutes: number,
  reminded: boolean
}
```

### Key Technologies
- **Vanilla JavaScript ES6+** - No frameworks or libraries
- **CSS Custom Properties** - Theme system with CSS variables
- **HTML5 APIs** - localStorage, Notifications, File API
- **Drag & Drop API** - Native HTML5 drag and drop

## Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License
This project is open source and available under the [MIT License](LICENSE).

## Author
**Michael Kelly**  
📧 michael.kelly.hash@gmail.com

---

*Built with vanilla JavaScript - no frameworks, no dependencies, just pure web technologies.*