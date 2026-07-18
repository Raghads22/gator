import { XMLParser } from "fast-xml-parser";


export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};


export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};



export async function fetchFeed(
  feedURL: string
): Promise<RSSFeed> {


  const response = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });


  if (!response.ok) {
    throw new Error(
      `failed to fetch feed: ${response.status}`
    );
  }


  const xml = await response.text();


  const parser = new XMLParser({
    processEntities: false,
  });


  const data = parser.parse(xml);


  if (!data.rss || !data.rss.channel) {
    throw new Error(
      "invalid RSS feed"
    );
  }


  const channel = data.rss.channel;


  if (
    typeof channel.title !== "string" ||
    typeof channel.link !== "string" ||
    typeof channel.description !== "string"
  ) {
    throw new Error(
      "missing channel metadata"
    );
  }


  let rawItems: any[] = [];


  if (channel.item) {

    if (Array.isArray(channel.item)) {
      rawItems = channel.item;
    } else {
      rawItems = [channel.item];
    }

  }


  const items: RSSItem[] = [];


  for (const item of rawItems) {

    if (
      typeof item.title !== "string" ||
      typeof item.link !== "string" ||
      typeof item.description !== "string" ||
      typeof item.pubDate !== "string"
    ) {
      continue;
    }


    items.push({
      title: item.title,
      link: item.link,
      description: item.description,
      pubDate: item.pubDate,
    });

  }



  return {
    channel: {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      item: items,
    },
  };

}
