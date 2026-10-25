"""BoWSys Official Bowling Rules Scoring Engine.
Standard 10-Frame Bowling rules with Strike, Spare, Foul, and 10th frame bonus support.
"""
from typing import List, Dict, Any, Optional

class BowlingScorer:
    @staticmethod
    def calculate_frame_scores(rolls: List[int], max_frames: int = 10) -> List[Dict[str, Any]]:
        """Calculate score frame-by-frame for a sequence of rolls.
        Returns a list of up to max_frames frame dictionaries with details.
        """
        frames: List[Dict[str, Any]] = []
        roll_idx = 0
        running_total = 0

        for frame_num in range(1, max_frames + 1):
            if roll_idx >= len(rolls):
                break

            frame_data: Dict[str, Any] = {
                "frame": frame_num,
                "rolls": [],
                "is_strike": False,
                "is_spare": False,
                "frame_score": 0,
                "cumulative_score": 0,
                "completed": False
            }

            # Regular frames (all except the last one)
            if frame_num < max_frames:
                first_roll = rolls[roll_idx]
                if first_roll == 10:
                    # Strike
                    frame_data["is_strike"] = True
                    frame_data["rolls"] = [10]
                    roll_idx += 1
                    # Can we score this strike yet?
                    if roll_idx + 1 < len(rolls):
                        bonus = rolls[roll_idx] + rolls[roll_idx + 1]
                        frame_data["frame_score"] = 10 + bonus
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True
                    else:
                        frame_data["completed"] = False
                else:
                    frame_data["rolls"].append(first_roll)
                    roll_idx += 1
                    if roll_idx < len(rolls):
                        second_roll = rolls[roll_idx]
                        frame_data["rolls"].append(second_roll)
                        roll_idx += 1

                        if first_roll + second_roll == 10:
                            # Spare
                            frame_data["is_spare"] = True
                            if roll_idx < len(rolls):
                                bonus = rolls[roll_idx]
                                frame_data["frame_score"] = 10 + bonus
                                running_total += frame_data["frame_score"]
                                frame_data["cumulative_score"] = running_total
                                frame_data["completed"] = True
                            else:
                                frame_data["completed"] = False
                        else:
                            # Open frame
                            frame_data["frame_score"] = first_roll + second_roll
                            running_total += frame_data["frame_score"]
                            frame_data["cumulative_score"] = running_total
                            frame_data["completed"] = True
                    else:
                        frame_data["completed"] = False

            # Last frame (10th or max_frames)
            else:
                frame_last_rolls = rolls[roll_idx:roll_idx + 3]
                frame_data["rolls"] = frame_last_rolls

                if len(frame_last_rolls) >= 1:
                    if frame_last_rolls[0] == 10:
                        frame_data["is_strike"] = True
                    elif len(frame_last_rolls) >= 2 and frame_last_rolls[0] + frame_last_rolls[1] == 10:
                        frame_data["is_spare"] = True

                # Completion conditions for last frame:
                # 3 rolls if strike or spare
                # 2 rolls if open frame
                if frame_data["is_strike"] or frame_data["is_spare"]:
                    if len(frame_last_rolls) == 3:
                        frame_data["frame_score"] = sum(frame_last_rolls)
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True
                else:
                    if len(frame_last_rolls) >= 2:
                        frame_data["frame_score"] = frame_last_rolls[0] + frame_last_rolls[1]
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True

                roll_idx += len(frame_last_rolls)

            frames.append(frame_data)

        return frames

    @classmethod
    def calculate_total_score(cls, rolls: List[int], max_frames: int = 10) -> int:
        """Returns the current cumulative total score."""
        frames = cls.calculate_frame_scores(rolls, max_frames=max_frames)
        if not frames:
            return 0
        completed_scores = [f["cumulative_score"] for f in frames if f["completed"]]
        if completed_scores:
            return completed_scores[-1]
        # Partial score if no frames completed yet
        return sum(rolls)

    @classmethod
    def recalculate_player(cls, player: Dict[str, Any], max_frames: int = 10) -> Dict[str, Any]:
        """Recalculates all frames and total score for a player."""
        player["frames"] = cls.calculate_frame_scores(player["rolls"], max_frames=max_frames)
        player["total_score"] = cls.calculate_total_score(player["rolls"], max_frames=max_frames)
        return player
