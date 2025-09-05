import React, { useEffect, useState } from "react";
import { Circle, Image, Layer, Line, Stage } from "react-konva";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [points, setPoints] = useState([]);
  const [distance, setDistance] = useState("");
  const [scale, setScale] = useState(null);
  const [floorPlan, setFloorPlan] = useState([]);
  const [isDrawingEnabled, setDrawingEnabled] = useState(false);
  const [isDrawingComplete, setDrawingComplete] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [cursorPosition, setCursorPosition] = useState({ x: -10, y: -10 });
  const [isCursorVisible, setCursorVisible] = useState(false);
  const konvaImage = useKonvaImage(image);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
      setPoints([]);
      setScale(null);
      setDistance("");
      setFloorPlan([]);
      setDrawingEnabled(false);
      setDrawingComplete(false);
    };

    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const handleStageClick = (event) => {
    const stage = event.target.getStage();
    const pos = stage.getPointerPosition();

    if (isDrawingEnabled) {
      handleDrawingClick(pos);
    } else if (!isDrawingComplete) {
      handleScalingClick(pos);
    }
  };

  const handleScalingClick = (pos) => {
    if (points.length >= 2) return;
    setPoints([...points, pos]);
  };

  const handleDrawingClick = (pos) => {
    if (floorPlan.length > 0) {
      const firstPoint = floorPlan[0];
      const distanceToFirst = Math.sqrt(
        Math.pow(pos.x - firstPoint.x, 2) + Math.pow(pos.y - firstPoint.y, 2)
      );
      if (distanceToFirst < 10 && floorPlan.length > 1) {
        setFloorPlan([...floorPlan, firstPoint]);
        setDrawingEnabled(false);
        setDrawingComplete(true);
        alert("도면 생성이 완료되었습니다.");
        return;
      }
    }
    setFloorPlan([...floorPlan, pos]);
  };

  const handleDistanceChange = (event) => {
    setDistance(event.target.value);
  };

  const handleUploadComplete = () => {
    if (points.length === 2 && distance) {
      const pixelDistance = Math.sqrt(
        Math.pow(points[1].x - points[0].x, 2) +
          Math.pow(points[1].y - points[0].y, 2)
      );
      setScale(parseFloat(distance) / pixelDistance);
      setDrawingEnabled(true);
      alert("축척이 설정되었습니다. 이제 도면을 그리세요.");
    } else {
      alert("두 점을 찍고 실제 거리를 입력해주세요.");
    }
  };

  const handleResetPoints = () => {
    setPoints([]);
  };

  const handleResetFloorPlan = () => {
    setFloorPlan([]);
    setDrawingEnabled(true);
    setDrawingComplete(false);
  };

  const handleMouseMove = (event) => {
    const stage = event.target.getStage();
    let pos = stage.getPointerPosition();

    if (event.evt.shiftKey) {
      if (!isDrawingEnabled && points.length === 1) {
        const lastPoint = points[0];
        const dx = Math.abs(pos.x - lastPoint.x);
        const dy = Math.abs(pos.y - lastPoint.y);
        if (dx > dy) {
          pos = { x: pos.x, y: lastPoint.y };
        } else {
          pos = { x: lastPoint.x, y: pos.y };
        }
      } else if (isDrawingEnabled && floorPlan.length > 0) {
        const lastPoint = floorPlan[floorPlan.length - 1];
        const dx = Math.abs(pos.x - lastPoint.x);
        const dy = Math.abs(pos.y - lastPoint.y);
        if (dx > dy) {
          pos = { x: pos.x, y: lastPoint.y };
        } else {
          pos = { x: lastPoint.x, y: pos.y };
        }
      }
    }

    setCursorPosition(pos);
  };

  const handleMouseLeave = () => {
    setCursorVisible(false);
  };

  const handleMouseEnter = () => {
    setCursorVisible(true);
  };

  useEffect(() => {
    if (konvaImage) {
      setImageSize({ width: konvaImage.width, height: konvaImage.height });
    }
  }, [konvaImage]);

  return (
    <div className="App">
      <div className="sidebar">
        <input type="file" onChange={handleImageUpload} accept="image/*" />
        {image && !isDrawingEnabled && !isDrawingComplete && (
          <div>
            <p>이미지 위에 두 점을 클릭하여 선을 그리세요.</p>
            <input
              type="number"
              value={distance}
              onChange={handleDistanceChange}
              placeholder="실제 거리 (m)"
            />
            <button onClick={handleUploadComplete}>축척 설정</button>
            {points.length > 0 && (
              <button onClick={handleResetPoints}>다시 그리기</button>
            )}
          </div>
        )}
        {(isDrawingEnabled || isDrawingComplete) && (
          <div>
            <p>
              {isDrawingEnabled
                ? "도면을 그리세요. 첫 점을 다시 클릭하면 완료됩니다."
                : "도면이 완성되었습니다."}
            </p>
            <button onClick={handleResetFloorPlan}>다시 그리기</button>
          </div>
        )}
      </div>
      <div className="main-content">
        {image && (
          <Stage
            width={imageSize.width}
            height={imageSize.height}
            onClick={handleStageClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
            style={{ cursor: isDrawingEnabled ? "crosshair" : "default" }}
          >
            <Layer>
              <Image image={konvaImage} />
              {!isDrawingEnabled && !isDrawingComplete && (
                <>
                  {points.map((point, i) => (
                    <Circle
                      key={i}
                      x={point.x}
                      y={point.y}
                      radius={5}
                      fill="red"
                    />
                  ))}
                  {points.length === 2 && (
                    <Line
                      points={points.flatMap((p) => [p.x, p.y])}
                      stroke="red"
                      strokeWidth={2}
                    />
                  )}
                  {points.length === 1 && isCursorVisible && (
                    <Line
                      points={[
                        points[0].x,
                        points[0].y,
                        cursorPosition.x,
                        cursorPosition.y,
                      ]}
                      stroke="red"
                      strokeWidth={2}
                      opacity={0.5}
                      dash={[10, 5]}
                    />
                  )}
                </>
              )}
              {(isDrawingEnabled || isDrawingComplete) &&
                floorPlan.length > 0 && (
                  <>
                    <Line
                      points={floorPlan.flatMap((p) => [p.x, p.y])}
                      stroke="blue"
                      strokeWidth={3}
                      closed={isDrawingComplete}
                    />
                    {floorPlan.map((point, i) => (
                      <Circle
                        key={i}
                        x={point.x}
                        y={point.y}
                        radius={5}
                        fill="blue"
                      />
                    ))}
                  </>
                )}
              {isDrawingEnabled && floorPlan.length > 0 && isCursorVisible && (
                <Line
                  points={[
                    floorPlan[floorPlan.length - 1].x,
                    floorPlan[floorPlan.length - 1].y,
                    cursorPosition.x,
                    cursorPosition.y,
                  ]}
                  stroke="blue"
                  strokeWidth={3}
                  opacity={0.5}
                  dash={[10, 5]}
                />
              )}
              {isCursorVisible &&
                (isDrawingEnabled ||
                  (!isDrawingComplete && points.length < 2)) && (
                  <Circle
                    x={cursorPosition.x}
                    y={cursorPosition.y}
                    radius={5}
                    stroke={isDrawingEnabled ? "blue" : "black"}
                    strokeWidth={1}
                  />
                )}
            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
}

function useKonvaImage(src) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    if (src) {
      const img = new window.Image();
      img.src = src;
      img.onload = () => setImage(img);
    }
  }, [src]);
  return image;
}

export default App;
