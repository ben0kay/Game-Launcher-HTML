import unittest
from collect_layers import quakes,fires
class Layers(unittest.TestCase):
    def test_quakes(self):
        raw={"features":[{"id":"a","geometry":{"type":"Point","coordinates":[12,34,5]},"properties":{"type":"earthquake","mag":4.1,"time":1700000000000}},{"id":"b","geometry":{"type":"Point","coordinates":[12,34,5]},"properties":{"type":"quarry blast","mag":4.1,"time":1700000000000}}]}
        self.assertEqual(len(quakes(raw)),1)
        self.assertEqual(quakes(raw)[0]["depth"],5)
    def test_fire(self):
        raw={"events":[{"id":"a","title":"Fire","closed":None,"geometry":[{"date":"2026-12-09T10:00:00Z","type":"Point","coordinates":[1,2]}]},{"id":"b","closed":"2026-12-09","geometry":[]}]}
        self.assertEqual(len(fires(raw)),1)
        self.assertEqual(fires(raw)[0]["lon"],1)
if __name__=="__main__": unittest.main()
