import { Stack } from "@mui/material";
import CastChip, { type CastChipCast } from "components/CastChip";

export function TweetCastTags({ taggedCasts }: { taggedCasts: CastChipCast[] }) {
  return (
    <Stack
      direction="row"
      spacing={0.5}
      alignItems={"center"}
      useFlexGap
      sx={{ width: "100%", flexWrap: "wrap" }}
    >
      {taggedCasts.map((cast, index) => (
        <CastChip
          key={cast.id}
          cast={cast}
          dataTestId={`cast-tag-${index + 1}`}
        />
      ))}
    </Stack>
  );
}
