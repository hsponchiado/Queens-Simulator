"""Build Main Campus terrain from the Ontario LiDAR-derived Digital Terrain Model."""
from pathlib import Path
from urllib.request import urlretrieve
import numpy as np
from PIL import Image, ImageDraw

URL = ('https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/'
       'Ontario_DTM_LidarDerived/ImageServer/exportImage?'
       'bbox=-76.5026438,44.22062343,-76.4876062,44.23142257&bboxSR=4326&imageSR=4326'
       '&size=600,600&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image')


def terrain(shore):
    path = Path('.cache/king.tif')
    if not path.exists():
        path.parent.mkdir(exist_ok=True)
        urlretrieve(URL, path)
    with Image.open(path) as im:
        # The service expands the requested bounds to make its pixels square.
        dx, dy, _ = im.tag_v2[33550]
        _, _, _, west, north, _ = im.tag_v2[33922]
        raw = np.asarray(im, dtype=float)
    x = (west + (np.arange(raw.shape[1]) + .5)*dx + 76.495125)*79800
    z = (44.226023 - north + (np.arange(raw.shape[0]) + .5)*dy)*111120
    grid = np.arange(-600, 601, 5)
    # Smooth over small retaining walls, kerbs and stairs, preserving street grades.
    def weights(axis):
        delta = grid[:, None] - axis
        w = np.exp(-.5*(delta/6)**2)
        w[abs(delta) > 24] = 0
        return w/w.sum(axis=1, keepdims=True)
    valid = (raw > 65) & (raw < 120)
    wx, wz = weights(x), weights(z)
    coverage = wz @ valid @ wx.T
    if coverage.min() < .5:
        raise ValueError('Incomplete elevation coverage')
    dem = (wz @ np.where(valid, raw, 0) @ wx.T) / coverage
    # Keep the lake flat to the mapped shoreline. Anchor local model heights at Grant Hall.
    mask = Image.new('L', (len(grid), len(grid)))
    ImageDraw.Draw(mask).polygon([((a+600)/5, (b+600)/5) for a,b in shore] +
                                 [(300,300),(-30,300)], fill=1)
    dem[np.asarray(mask) > 0] = 73.94
    return np.round(dem - 90.30, 2).tolist()
