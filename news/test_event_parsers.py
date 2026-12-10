import unittest
from event_parsers import eonet,gdacs,firms
class Tests(unittest.TestCase):
    def test_polygon(self):
        r=eonet({"events":[{"id":"a","geometry":[{"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,0]]],"date":"2026-12-10T00:00:00Z"}]}]})
        self.assertEqual(r[0]["geometry"]["type"],"MultiPolygon")
    def test_gdacs(self):
        r=gdacs({"features":[{"geometry":{"type":"Point","coordinates":[0,0]},"properties":{"eventid":1,"eventtype":"FL","todate":"2026-12-10T00:00:00","alertlevel":"Orange"}}]})
        self.assertEqual(r[0]["severity"],"orange")
    def test_firms(self):
        r=firms(b"latitude,longitude,acq_date,acq_time,confidence,frp\n1.01,2.01,2026-12-10,0100,n,2\n1.02,2.03,2026-12-10,0200,h,3\n1.04,2.03,2026-12-10,0200,l,3")
        self.assertEqual(r[0]["count"],2)
if __name__=="__main__":unittest.main()
