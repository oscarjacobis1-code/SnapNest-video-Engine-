import json
from pathlib import Path
import unittest
from timeline import crossings, interpolate, validate

class TimelineTests(unittest.TestCase):
    def test_boundary_entry_and_exit(self):
        track=[{"at":0,"value":[-3,0,0]}, {"at":6,"value":[3,0,0],"ease":"linear"}]
        self.assertEqual(crossings(track,[0,0,0],1,61,10),
                         [{"frame":20,"type":"enter"},{"frame":41,"type":"exit"}])

    def test_random_access_is_independent_of_scrubbing_order(self):
        track=[{"at":0,"value":[0,2,3]}, {"at":4,"value":[8,6,1]}]
        self.assertEqual(interpolate(track,2,[0,0,0]),[4,4,2])
        interpolate(track,3,[0,0,0])
        self.assertEqual(interpolate(track,2,[0,0,0]),[4,4,2])

    def test_project_has_42_seconds_and_two_languages(self):
        file=Path(__file__).resolve().parents[2]/"projects/laundry-nfc/project.json"
        project=validate(json.loads(file.read_text()))
        self.assertEqual(sum(s["seconds"] for s in project["scenes"]),42)
        self.assertTrue(all(s["narration"]["en"] and s["narration"]["es"] for s in project["scenes"]))
