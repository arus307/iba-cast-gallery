import type { Tweet } from "../api/index";
import type { TwitterComponents } from "./types";
import { TweetContainer } from "./tweet-container";
import { TweetHeader } from "./tweet-header";
import { TweetInReplyTo } from "./tweet-in-reply-to";
import { TweetBody } from "./tweet-body";
import { TweetMedia } from "./tweet-media";
import { TweetInfo } from "./tweet-info";
import { TweetActions } from "./tweet-actions";
import { TweetReplies } from "./tweet-replies";
import { QuotedTweet } from "./quoted-tweet/index";
import { enrichTweet } from "../utils";
import { useMemo, useState } from "react";
import { Button } from "@mui/material";
import type { CastDto } from "@iba-cast-gallery/types";
import { TweetFooter } from "./tweet-footer";

type Props = {
  tweet: Tweet;
  components?: Omit<TwitterComponents, "TweetNotFound">;
  taggedCasts: {
    order: number;
    cast: CastDto;
  }[];
};

export const EmbeddedTweet = ({ tweet: t, components, taggedCasts }: Props) => {
  // useMemo does nothing for RSC but it helps when the component is used in the client (e.g by SWR)
  const tweet = useMemo(() => enrichTweet(t), [t]);
  const [displayTweet, setDisplayTweet] = useState<boolean>(false);

  return (
    <TweetContainer dataTestId={tweet.id_str}>
      {displayTweet && <TweetHeader tweet={tweet} components={components} />}
      {displayTweet && tweet.in_reply_to_status_id_str && (
        <TweetInReplyTo tweet={tweet} />
      )}
      {displayTweet && <TweetBody tweet={tweet} />}
      {tweet.mediaDetails?.length ? (
        <TweetMedia tweet={tweet} components={components} />
      ) : null}
      {displayTweet && tweet.quoted_tweet && (
        <QuotedTweet tweet={tweet.quoted_tweet} />
      )}
      <TweetInfo tweet={tweet} />
      {displayTweet && <TweetActions tweet={tweet} />}
      {displayTweet && <TweetReplies tweet={tweet} />}
      <TweetFooter id={tweet.id_str} taggedCasts={taggedCasts}>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setDisplayTweet(!displayTweet)}
        >
          {displayTweet ? "画像のみ表示" : "詳細表示"}
        </Button>
      </TweetFooter>
    </TweetContainer>
  );
};
