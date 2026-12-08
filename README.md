# CampusFind – Project Part 2: Final Release

## Project Overview

CampusFind is a lost and found website designed for students on campus. It allows students to report missing items, share information about found items, and view recent reports.

For Part 2, we built on our original website by adding user authentication, permanent database storage, and functionality for managing reports.

## Features

- User registration and login
- Secure password hashing
- Login and logout navigation
- View lost and found reports
- Submit new reports
- Edit and delete personal reports
- Delete confirmation
- Permanent storage using MongoDB Atlas
- Responsive website design
- Protected routes for logged-in users

## Technologies Used

- Node.js
- Express.js
- EJS
- HTML and CSS
- JavaScript
- MongoDB Atlas
- Mongoose
- bcryptjs
- Express Session
- Connect Mongo
- GitHub
- Render

## Project Structure

- `config/` – Database connection
- `models/` – User and report database models
- `middleware/` – Authentication and error handling
- `routes/` – Authentication and report functionality
- `views/` – Website pages and partials
- `public/` – Stylesheets and logo
- `app.js` – Main application file
- `package.json` – Project dependencies
- `.gitignore` – Prevents private files from being uploaded

## How to Run the Project

1. Clone the GitHub repository.
2. Open the project in VS Code.
3. Run `npm install`.
4. Create a `.env` file containing the following variables:

   - `MONGODB_URI`
   - `SESSION_SECRET`
   - `PORT=3000`

5. Run `npm start`.
6. Open `http://localhost:3000` in a browser.

## Security

User passwords are hashed before being stored in the database. Users must be logged in to create reports and can only edit or delete their own reports. Database credentials and session secrets are stored in environment variables and are not included in the GitHub repository.

## Deployment

- GitHub is used for version control.
- Render is used for cloud hosting.
- MongoDB Atlas is used for cloud database storage.

## References and Acknowledgements

- Express documentation: https://expressjs.com/
- Mongoose documentation: https://mongoosejs.com/
- MongoDB documentation: https://www.mongodb.com/docs/

## Course Information

**Course:** INFR3120 – Web and Scripting Programming

**Project:** CampusFind – Final Release

**Institution:** Ontario Tech University