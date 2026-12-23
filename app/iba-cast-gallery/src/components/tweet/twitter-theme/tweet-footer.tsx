import type { ReactNode } from "react";
import { Stack, Grid } from "@mui/material";
import CastChip from "components/CastChip";
import type { CastDto } from "@iba-cast-gallery/types";
import FavoriteButton from "components/tweet/twitter-theme/favorite-button";

export function TweetFooter({ id, taggedCasts, children }: {
  id: string;
  taggedCasts: { order: number; cast: CastDto }[];
  children?: ReactNode;
}) {
  return (
    <Grid container alignItems="center">
      <Grid size="grow">
        <Stack
          direction="row"
          spacing={0.5}
          alignItems={"center"}
          useFlexGap
          sx={{ width: "100%", flexWrap: "wrap" }}
        >
          {[...taggedCasts]
            .sort((a, b) => a.order - b.order)
            .map((a) => (
              <CastChip
                key={a.cast.id}
                cast={a.cast}
                dataTestId={`cast-tag-${a.order}`}
              />
            ))}
        </Stack>
      </Grid>
      <Grid>
        <FavoriteButton tweetId={id} />
      </Grid>
      {children && <Grid>{children}</Grid>}
    </Grid>
  );
}
