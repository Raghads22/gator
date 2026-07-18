import { fetchFeed } from "./fetchFeed.js";

import {
  getNextFeedToFetch,
  markFeedFetched,
} from "../db/queries/feeds.js";

import {
  createPost,
} from "../db/queries/posts.js";


export async function scrapeFeeds() {

  const feed = await getNextFeedToFetch();


  if (!feed) {
    console.log("no feeds found");
    return;
  }


  console.log(
    `Fetching ${feed.url}`
  );


  const rss = await fetchFeed(
    feed.url
  );


  await markFeedFetched(
    feed.id
  );


  for (const item of rss.channel.item) {


    await createPost(
      item.title,
      item.link,
      item.description,
      new Date(item.pubDate),
      feed.id
    );


    console.log(
      `saved: ${item.title}`
    );

  }

}
