import pandas as pd
import numpy as np
import seaborn as sns

#vamso usar o ultralytics que é uma biblioteca e um framework, que é como se fosse uma caixa de ferramentas 
#vamos usar o YOLO (YOU ONLY LOOK ONCE)

from ultralytics import YOLO


modelo = YOLO("yolov8n.pt")
modelo.predict(source=0,show=True)