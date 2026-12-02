# YAM Board

The “Yet Another Message Board” or YAM Board for short, is a simple online message board in its early stages of development that aims to provide a simple, online alternative to message boards such as Reddit. It was created in the Software Development Life Cycle (SDLC) course in the Computer Programming Diploma by students at Red Deer Polytechnic. 
Our Primary design purpose with the YAM Board is to respect the user’s privacy and allow them to reply to posts anonymously. We will be maintaining the YAM boards and adding new features requested by users that make sense to implement.

## Setup the Project for Development

This project requires [NodeJS](https://nodejs.org/) and [MongoDb](https://www.mongodb.com/) to be installed on your system. Ensure that both are correctly installed and running before following the steps below.

1. Clone the repo using git
2. Open the project folder in the command prompt
3. Run `npm install` and wait for the dependencies to be installed
4. Copy the `.env.example` file and rename the copy to `.env`
5. Run `cd frontend | npm install` and wait for the dependencies to be installed
6. To run the frontend, open the command prompt inside the `frontend` folder and run `npm run dev`
7. To run the backend, open the command prompt inside the project folder and run `node server`
   
Both the frontend and the backend must be running for the application to function fully. To build the project for production, run `npm run build` in the project folder. To run the automated tests, run `npm run test` in the project folder.

## Setup the Project for Production

Follow these steps to setup the Blue-Green deployment environments. Setup for the Github Actions and deployment to the public will not be covered, as it’s too specific for any environment.

1. Ensure that [NodeJS](https://nodejs.org/) and [MongoDb](https://www.mongodb.com/), and Git is correctly installed on your server and running
2. Run `npm install -g pm2` in the command prompt and wait for the package to install
3. Create a new folder to contain the two environments
4. Open that folder in the command prompt and run `git clone https://github.com/LJPCODESTUDIO/message_board.git blue_env | git clone https://github.com/LJPCODESTUDIO/message_board.git green_env` and wait for the commands to complete
5. Open the `blue_env` folder, copy the `.env.example` file and rename the copy to `.env`
6. It is recommended, though not required, to edit the PORT and TOKEN_KEY variables in the `.env` file
7. Repeat steps 5 and 6 for the `green_env`. The PORT variable must be different than the one for `blue_env`. The TOKEN_KEY variable should match the one for `blue_env`
8. Copy the `deploy.sh` file to the folder created in step 3
9. Open the folder created in step 3 in the command prompt and run `bash deploy.sh` to start the application


References:

https://www.freecodecamp.org/news/how-to-secure-your-mern-stack-application/
https://www.geeksforgeeks.org/mern/beginners-guide-to-user-authentication-in-mern-stack/
https://github.com/Kuzma02/MERN-Login-And-Register-With-JSON-Web-Token

https://github.com/TedCady/Mern-Stack/blob/master/Readings_008_MERN_Auth/009_Login_Logout.md
https://howhttpworks.com/guides/cookie-security
https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
https://react.dev/learn/you-might-not-need-an-effect
https://dev.to/shahinn0x/understanding-model-controller-and-route-in-mern-stack-with-example-e4i
