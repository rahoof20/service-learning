# Deployment Guide: Library Management System

Follow these steps to host your application online for free.

## 1. Setup MongoDB Atlas (Database)

1.  Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2.  Create a new project and a free **Cluster**.
3.  Choose your provider and region (Default is fine).
4.  **Security**: 
    - Create a database user (e.g., `admin`). Save the password safely!
    - Add your **IP address** to the IP Access List (use `0.0.0.0/0` to allow access from anywhere for now).
5.  **Connect**:
    - Click **Connect** on your cluster.
    - Choose **Connect your application**.
    - Copy the **Connection String** (e.g., `mongodb+srv://admin:<password>@cluster0.abcde.mongodb.net/libraryDB`).

## 2. Prepare for Render Deployment

1.  Go to [Render](https://render.com/) and create a free account.
2.  Connect your GitHub repository to Render (or upload your project manually).
    - *Note: You need to push your code to a GitHub repository first.*
3.  Create a new **Web Service**.
4.  Select your repository.

## 3. Configure the Web Service on Render

Set the following options during creation:

-   **Name**: `library-management-system`
-   **Environment**: `Node`
-   **Root Directory**: `backend`
-   **Build Command**: `npm install`
-   **Start Command**: `npm start`

### Environment Variables

Click on the **Advanced** button and add these variables:

| Key           | Value                                      |
| :------------ | :----------------------------------------- |
| `MONGODB_URI` | *Your MongoDB Atlas connection string*     |
| `PORT`        | `10000` (Render's default, or leave blank) |

## 4. Final Steps

1.  Click **Create Web Service**.
2.  Render will build and deploy your app. Once finished, it will provide a URL like `https://library-management-system.onrender.com`.
3.  Open the URL and your system should be live!

> [!TIP]
> Since the backend serves the frontend statically, you only need to host the backend. The frontend will automatically work at the same URL.
