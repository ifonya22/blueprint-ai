import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Canvas as FabricCanvas, Line, Rect, Circle, Path } from "fabric";
import { 
  Eraser, 
  RotateCcw, 
  Download, 
  MousePointer, 
  Minus, 
  Square, 
  CircleIcon, 
  PenTool,
  Move,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import { toast } from "sonner";

type Tool = "select" | "line" | "rectangle" | "circle" | "draw";

export const DrawingCanvas = () => {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [isDrawingLine, setIsDrawingLine] = useState(false);
  const [lineStartPoint, setLineStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [tempLine, setTempLine] = useState<Line | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState<{ x: number; y: number } | null>(null);

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || !canvasContainerRef.current) return;

    const container = canvasContainerRef.current;
    const canvas = new FabricCanvas(canvasRef.current, {
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundColor: "#ffffff",
      selection: true,
    });

    // Add grid
    addGrid(canvas);

    setFabricCanvas(canvas);

    // Handle window resize
    const handleResize = () => {
      if (canvasContainerRef.current) {
        canvas.setDimensions({
          width: canvasContainerRef.current.clientWidth,
          height: canvasContainerRef.current.clientHeight,
        });
        canvas.renderAll();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      canvas.dispose();
    };
  }, []);

  // Handle tool changes
  useEffect(() => {
    if (!fabricCanvas) return;

    fabricCanvas.isDrawingMode = activeTool === "draw";
    fabricCanvas.selection = activeTool === "select";

    if (activeTool === "draw" && fabricCanvas.freeDrawingBrush) {
      fabricCanvas.freeDrawingBrush.color = "#2563eb";
      fabricCanvas.freeDrawingBrush.width = 3;
    }

    // Enable/disable object selection based on tool, but never for grid lines
    fabricCanvas.forEachObject((obj) => {
      // Skip grid lines - they should always remain non-selectable
      if (obj instanceof Line && obj.selectable === false && obj.evented === false) {
        return;
      }
      
      obj.selectable = activeTool === "select";
      obj.evented = activeTool === "select";
    });

    fabricCanvas.renderAll();
  }, [activeTool, fabricCanvas]);

  const addGrid = (canvas: FabricCanvas) => {
    const gridSize = 20;
    const width = canvas.width || 800;
    const height = canvas.height || 600;

    for (let i = 0; i < width / gridSize; i++) {
      const lineV = new Line([i * gridSize, 0, i * gridSize, height], {
        stroke: "#e5e7eb",
        strokeWidth: 1,
        selectable: false,
        evented: false,
      });
      canvas.add(lineV);
    }

    for (let i = 0; i < height / gridSize; i++) {
      const lineH = new Line([0, i * gridSize, width, i * gridSize], {
        stroke: "#e5e7eb",
        strokeWidth: 1,
        selectable: false,
        evented: false,
      });
      canvas.add(lineH);
    }
  };

  const snapToGrid = (value: number, gridSize: number = 20): number => {
    return Math.round(value / gridSize) * gridSize;
  };

  const findNearbyPoint = (x: number, y: number, threshold: number = 20): { x: number; y: number } | null => {
    if (!fabricCanvas) return null;

    const objects = fabricCanvas.getObjects();
    for (const obj of objects) {
      if (obj instanceof Line) {
        const x1 = obj.x1 || 0;
        const y1 = obj.y1 || 0;
        const x2 = obj.x2 || 0;
        const y2 = obj.y2 || 0;

        // Check start point
        if (Math.abs(x - x1) < threshold && Math.abs(y - y1) < threshold) {
          return { x: x1, y: y1 };
        }

        // Check end point
        if (Math.abs(x - x2) < threshold && Math.abs(y - y2) < threshold) {
          return { x: x2, y: y2 };
        }
      }
    }

    return null;
  };

  // Handle mouse events for custom drawing
  useEffect(() => {
    if (!fabricCanvas) return;

  const handleMouseDown = (e: any) => {
      // Don't interfere with free drawing mode
      if (activeTool === "draw") return;

      const pointer = fabricCanvas.getPointer(e.e);
      let x = pointer.x;
      let y = pointer.y;

      // Pan mode with space key
      if (e.e.shiftKey) {
        setIsPanning(true);
        setLastPanPoint({ x: e.e.clientX, y: e.e.clientY });
        fabricCanvas.selection = false;
        return;
      }

      // Snap to nearby points
      const nearbyPoint = findNearbyPoint(x, y);
      if (nearbyPoint) {
        x = nearbyPoint.x;
        y = nearbyPoint.y;
      } else {
        // Snap to grid
        x = snapToGrid(x);
        y = snapToGrid(y);
      }

      if (activeTool === "line") {
        if (!isDrawingLine) {
          setIsDrawingLine(true);
          setLineStartPoint({ x, y });

          const line = new Line([x, y, x, y], {
            stroke: "#2563eb",
            strokeWidth: 3,
            selectable: false,
            evented: false,
          });
          fabricCanvas.add(line);
          setTempLine(line);
        } else {
          // Finish line
          if (tempLine) {
            tempLine.set({ selectable: true, evented: true });
            setTempLine(null);
          }
          setIsDrawingLine(false);
          setLineStartPoint(null);
        }
      } else if (activeTool === "rectangle") {
        const rect = new Rect({
          left: x,
          top: y,
          width: 100,
          height: 100,
          fill: "transparent",
          stroke: "#2563eb",
          strokeWidth: 3,
        });
        fabricCanvas.add(rect);
      } else if (activeTool === "circle") {
        const circle = new Circle({
          left: x,
          top: y,
          radius: 50,
          fill: "transparent",
          stroke: "#2563eb",
          strokeWidth: 3,
        });
        fabricCanvas.add(circle);
      }
    };

    const handleMouseMove = (e: any) => {
      // Don't interfere with free drawing mode
      if (activeTool === "draw") return;

      if (isPanning && lastPanPoint) {
        const deltaX = e.e.clientX - lastPanPoint.x;
        const deltaY = e.e.clientY - lastPanPoint.y;
        
        const vpt = fabricCanvas.viewportTransform;
        if (vpt) {
          vpt[4] += deltaX;
          vpt[5] += deltaY;
          fabricCanvas.requestRenderAll();
        }
        
        setLastPanPoint({ x: e.e.clientX, y: e.e.clientY });
        return;
      }

      if (isDrawingLine && tempLine) {
        const pointer = fabricCanvas.getPointer(e.e);
        let x = pointer.x;
        let y = pointer.y;

        // Snap to nearby points
        const nearbyPoint = findNearbyPoint(x, y);
        if (nearbyPoint) {
          x = nearbyPoint.x;
          y = nearbyPoint.y;
        } else {
          // Snap to grid
          x = snapToGrid(x);
          y = snapToGrid(y);
        }

        tempLine.set({ x2: x, y2: y });
        fabricCanvas.renderAll();
      }
    };

    const handleMouseUp = () => {
      if (isPanning) {
        setIsPanning(false);
        setLastPanPoint(null);
        fabricCanvas.selection = true;
      }
    };

    fabricCanvas.on("mouse:down", handleMouseDown);
    fabricCanvas.on("mouse:move", handleMouseMove);
    fabricCanvas.on("mouse:up", handleMouseUp);

    return () => {
      fabricCanvas.off("mouse:down", handleMouseDown);
      fabricCanvas.off("mouse:move", handleMouseMove);
      fabricCanvas.off("mouse:up", handleMouseUp);
    };
  }, [fabricCanvas, activeTool, isDrawingLine, tempLine, lineStartPoint, isPanning, lastPanPoint]);

  const handleClear = () => {
    if (!fabricCanvas) return;
    
    const objects = fabricCanvas.getObjects().filter((obj) => {
      return !(obj instanceof Line && obj.selectable === false);
    });
    
    objects.forEach((obj) => fabricCanvas.remove(obj));
  };

  const handleUndo = () => {
    if (!fabricCanvas) return;
    
    const objects = fabricCanvas.getObjects().filter((obj) => {
      return !(obj instanceof Line && obj.selectable === false);
    });
    
    if (objects.length === 0) return;
    
    fabricCanvas.remove(objects[objects.length - 1]);
  };

  const handleDelete = () => {
    if (!fabricCanvas) return;
    
    const activeObjects = fabricCanvas.getActiveObjects();
    if (activeObjects.length === 0) return;
    
    activeObjects.forEach((obj) => fabricCanvas.remove(obj));
    fabricCanvas.discardActiveObject();
  };

  const handleExportJSON = () => {
    if (!fabricCanvas) return;
    
    const json = fabricCanvas.toJSON();
    const dataStr = JSON.stringify(json, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = "apartment-plan.json";
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const handleZoomIn = () => {
    if (!fabricCanvas) return;
    const zoom = fabricCanvas.getZoom();
    fabricCanvas.setZoom(zoom * 1.1);
  };

  const handleZoomOut = () => {
    if (!fabricCanvas) return;
    const zoom = fabricCanvas.getZoom();
    fabricCanvas.setZoom(zoom * 0.9);
  };

  const handleResetView = () => {
    if (!fabricCanvas) return;
    fabricCanvas.setZoom(1);
    fabricCanvas.viewportTransform = [1, 0, 0, 1, 0, 0];
    fabricCanvas.renderAll();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] gap-4">
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-2 items-center bg-card p-2 rounded-lg border border-border">
          <span className="text-sm font-medium text-muted-foreground px-2">Инструменты:</span>
          <Button
            onClick={() => setActiveTool("select")}
            variant={activeTool === "select" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <MousePointer className="h-4 w-4" />
            Выбор
          </Button>
          <Button
            onClick={() => setActiveTool("line")}
            variant={activeTool === "line" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <Minus className="h-4 w-4" />
            Линия
          </Button>
          <Button
            onClick={() => setActiveTool("rectangle")}
            variant={activeTool === "rectangle" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <Square className="h-4 w-4" />
            Прямоугольник
          </Button>
          <Button
            onClick={() => setActiveTool("circle")}
            variant={activeTool === "circle" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <CircleIcon className="h-4 w-4" />
            Круг
          </Button>
          <Button
            onClick={() => setActiveTool("draw")}
            variant={activeTool === "draw" ? "default" : "outline"}
            size="sm"
            className="gap-2"
          >
            <PenTool className="h-4 w-4" />
            Рисовать
          </Button>
        </div>

        <div className="flex gap-2 items-center bg-card p-2 rounded-lg border border-border">
          <span className="text-sm font-medium text-muted-foreground px-2">Вид:</span>
          <Button
            onClick={handleZoomIn}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            onClick={handleZoomOut}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            onClick={handleResetView}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Move className="h-4 w-4" />
            Сброс
          </Button>
        </div>

        <div className="flex gap-2 items-center bg-card p-2 rounded-lg border border-border">
          <span className="text-sm font-medium text-muted-foreground px-2">Действия:</span>
          <Button
            onClick={handleUndo}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Отменить
          </Button>
          <Button
            onClick={handleDelete}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Eraser className="h-4 w-4" />
            Удалить
          </Button>
          <Button
            onClick={handleClear}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            Очистить всё
          </Button>
          <Button
            onClick={handleExportJSON}
            variant="default"
            size="sm"
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Сохранить JSON
          </Button>
        </div>
      </div>

      <div 
        ref={canvasContainerRef}
        className="flex-1 min-h-0 rounded-lg border-2 border-border overflow-hidden shadow-medium bg-white"
      >
        <canvas ref={canvasRef} />
      </div>

      
    </div>
  );
};
