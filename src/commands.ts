import { fetchFeed } from "./lib/rss/fetchFeed.js";
import { scrapeFeeds } from "./lib/rss/scrapeFeeds.js";
import { parseDuration } from "./lib/time.js";

import {
  deleteAllUsers,
  getUsers,
  createUser,
  getUserByName
} from "./lib/db/queries/users.js";


import {
  createFeed,
  getFeeds,
  getFeedByUrl
} from "./lib/db/queries/feeds.js";


import {
  createFeedFollow,
  deleteFeedFollow,
  getFeedFollowsForUser
} from "./lib/db/queries/feed_follows.js";


import {
  setUser,
  readConfig
} from "./config.js";


import type {
  Feed,
  User
} from "./lib/db/schema.js";

import {
 getPostsForUser
} from "./lib/db/queries/posts.js";



export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;


export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;


export type CommandsRegistry = {
  [key: string]: CommandHandler;
};



export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
): void {

  registry[cmdName] = handler;

}


export function middlewareLoggedIn(
  handler: UserCommandHandler
): CommandHandler {

  return async (
    cmdName: string,
    ...args: string[]
  ): Promise<void> => {

    const config = readConfig();

    const user = await getUserByName(
      config.currentUserName
    );

    if (!user) {
      throw new Error(
        `User ${config.currentUserName} not found`
      );
    }

    await handler(
      cmdName,
      user,
      ...args
    );
  };
}


export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {

  const handler = registry[cmdName];

  if (!handler) {
    throw new Error(`unknown command: ${cmdName}`);
  }

  await handler(cmdName, ...args);

}




export async function handlerReset(
  cmdName:string,
  ...args:string[]
):Promise<void>{

  await deleteAllUsers();

  console.log("database reset successfully");

}




export async function handlerRegister(
  cmdName:string,
  ...args:string[]
):Promise<void>{


  if(args.length === 0){
    throw new Error("name required");
  }


  const username = args[0];


  const existing =
    await getUserByName(username);


  if(existing){
    throw new Error("user already exists");
  }


  const user =
    await createUser(username);


  setUser(username);


  console.log("user created");

  console.log(user);

}




export async function handlerLogin(
 cmdName:string,
 ...args:string[]
):Promise<void>{


 if(args.length === 0){
  throw new Error("username is required");
 }


 const user =
 await getUserByName(args[0]);


 if(!user){
  throw new Error("user does not exist");
 }


 setUser(args[0]);


 console.log(`user set to ${args[0]}`);

}




export async function handlerUsers(
 cmdName:string,
 ...args:string[]
):Promise<void>{


 const users =
 await getUsers();


 const config =
 readConfig();


 for(const user of users){


  if(user.name === config.currentUserName){

   console.log(
    `* ${user.name} (current)`
   );


  }else{

   console.log(
    `* ${user.name}`
   );

  }

 }

}





export async function handlerAgg(
cmdName:string,
...args:string[]
){

 if(args.length===0){
  throw new Error(
   "duration required"
  );
 }


 const timeBetweenRequests =
 parseDuration(args[0]);


 console.log(
  `Collecting feeds every ${args[0]}`
 );


 await scrapeFeeds();


 const interval =
 setInterval(()=>{

  scrapeFeeds()
  .catch(console.error);

 },
 timeBetweenRequests);



 await new Promise<void>((resolve)=>{

 process.on("SIGINT",()=>{

  console.log(
   "Shutting down feed aggregator..."
  );


  clearInterval(interval);

  resolve();

 });

 });

}




export async function handlerFeeds(
 cmdName:string,
 ...args:string[]
):Promise<void>{


 const feeds =
 await getFeeds();


 for(const feed of feeds){


  console.log(`* ${feed.name}`);

  console.log(feed.url);

  console.log(`by ${feed.userName}`);

  console.log("");

 }


}





export function printFeed(
 feed:Feed,
 user:User
):void{


 console.log({

  id:feed.id,

  createdAt:feed.createdAt,

  updatedAt:feed.updatedAt,

  name:feed.name,

  url:feed.url,

  userId:feed.userId,

  user:user.name

 });


}



export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {


  if (args.length < 2) {
    throw new Error(
      "name and url required"
    );
  }


  const name = args[0];

  const url = args[1];



  const feed = await createFeed(
    name,
    url,
    user.id
  );



  await createFeedFollow(
    user.id,
    feed.id
  );



  printFeed(
    feed,
    user
  );

}





export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {


  if (args.length === 0) {
    throw new Error(
      "url required"
    );
  }



  const feed = await getFeedByUrl(
    args[0]
  );



  if (!feed) {
    throw new Error(
      "feed not found"
    );
  }



  const follow = await createFeedFollow(
    user.id,
    feed.id
  );



  console.log(
    `${follow.userName} follows ${follow.feedName}`
  );

}




export async function handlerFollowing(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {


  const follows =
    await getFeedFollowsForUser(
      user.id
    );



  for (const follow of follows) {

    console.log(
      `* ${follow.feedName}`
    );

  }

}


export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {


  if (args.length === 0) {
    throw new Error(
      "url required"
    );
  }


  const feed = await getFeedByUrl(
    args[0]
  );


  if (!feed) {
    throw new Error(
      "feed not found"
    );
  }


  await deleteFeedFollow(
    user.id,
    feed.id
  );


  console.log(
    `unfollowed ${feed.name}`
  );

}


export async function handlerBrowse(
 cmdName:string,
 user:User,
 ...args:string[]
){

 let limit = 2;


 if(args.length > 0){
   limit = Number(args[0]);
 }


 const posts =
 await getPostsForUser(
   user.id,
   limit
 );


 for(const post of posts){

   console.log(`* ${post.title}`);

   console.log(post.url);

   console.log("");

 }

}
