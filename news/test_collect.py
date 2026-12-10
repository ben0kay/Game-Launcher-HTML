import unittest
from collect import parse
class FeedTest(unittest.TestCase):
    def test_media(self):
        source=dict(name="Fixture",website="https://example.org",category="World",id="fixture")
        raw=b'<rss xmlns:media="http://search.yahoo.com/mrss/"><channel><item><title>Article</title><link>https://example.org/story</link><media:thumbnail url="https://example.org/photo.jpg" width="480"/><media:content url="https://example.org/video.mp4" type="video/mp4"/></item><item><title>Other</title><link>https://example.org/other</link><enclosure url="https://example.org/podcast.mp3" type="audio/mpeg"/></item></channel></rss>'
        items=parse(raw,source)
        self.assertEqual(items[0]["imageUrl"],"https://example.org/photo.jpg")
        self.assertIsNone(items[1]["imageUrl"])
if __name__=="__main__":
    unittest.main()
