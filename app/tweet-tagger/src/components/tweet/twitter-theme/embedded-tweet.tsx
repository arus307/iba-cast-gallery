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
import { Button, Grid } from "@mui/material";
import { TweetCastTags } from "./tweet-cast-tags";
import type { CastChipCast } from "components/CastChip";

type Props = {
  tweet: Tweet;
  components?: Omit<TwitterComponents, "TweetNotFound">;
  taggedCasts: CastChipCast[];
};

export const EmbeddedTweet = ({ tweet: t, components, taggedCasts }: Props) => {
  // useMemo does nothing for RSC but it helps when the component is used in the client (e.g by SWR)
  const tweet = useMemo(() => enrichTweet(t), [t]);
  const [displayTweet, setDisplayTweet] = useState<boolean>(false);
  return (
    <TweetContainer dataTestId={`tweet-container-${tweet.id_str}`}>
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
      <Grid container alignItems="center">
        <Grid size="grow">
          <TweetCastTags taggedCasts={taggedCasts} />
        </Grid>
        <Grid>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setDisplayTweet(!displayTweet)}
          >
            {displayTweet ? "画像のみ表示" : "詳細表示"}
          </Button>
        </Grid>
      </Grid>
    </TweetContainer>
  );
};
