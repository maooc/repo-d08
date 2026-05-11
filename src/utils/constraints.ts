import type { LayoutObject } from '@/types';

/**
 * 约束计算函数
 * 
 * 约束类型说明：
 * 1. left: 对象左边缘与父容器左边缘的距离保持不变
 * 2. right: 对象右边缘与父容器右边缘的距离保持不变
 * 3. top: 对象上边缘与父容器上边缘的距离保持不变
 * 4. bottom: 对象下边缘与父容器下边缘的距离保持不变
 * 5. centerX: 对象在水平方向上保持居中
 * 6. centerY: 对象在垂直方向上保持居中
 * 7. scale: 对象的尺寸随父容器尺寸按比例缩放
 * 
 * 约束组合规则：
 * - left + right: 左右边距固定，宽度自动调整
 * - top + bottom: 上下边距固定，高度自动调整
 * - centerX 与 left/right 互斥（left/right 优先）
 * - centerY 与 top/bottom 互斥（top/bottom 优先）
 * - scale 会影响尺寸计算，与其他约束组合时需要特殊处理
 */

/**
 * 计算约束边距
 * @param object 对象
 * @param parent 父容器
 * @returns 计算后的边距
 */
function calculateMargins(
  object: LayoutObject,
  parent: LayoutObject
): { left: number; right: number; top: number; bottom: number } {
  return {
    left: object.originalX,
    right: parent.originalWidth - (object.originalX + object.originalWidth),
    top: object.originalY,
    bottom: parent.originalHeight - (object.originalY + object.originalHeight),
  };
}

/**
 * 应用约束计算对象的新位置和尺寸
 * @param object 需要计算的对象
 * @param parent 父容器对象
 * @param newParentWidth 父容器新宽度
 * @param newParentHeight 父容器新高度
 * @returns 计算后的新位置和尺寸
 */
export function applyConstraints(
  object: LayoutObject,
  parent: LayoutObject,
  newParentWidth: number,
  newParentHeight: number
): { x: number; y: number; width: number; height: number } {
  const constraints = object.constraints;
  const margins = calculateMargins(object, parent);
  
  // 计算缩放比例
  const scaleX = newParentWidth / parent.originalWidth;
  const scaleY = newParentHeight / parent.originalHeight;
  
  let newX = object.originalX;
  let newY = object.originalY;
  let newWidth = object.originalWidth;
  let newHeight = object.originalHeight;
  
  // 水平方向约束处理
  if (constraints.scale) {
    // 缩放约束：尺寸按比例缩放
    newWidth = object.originalWidth * scaleX;
    
    // 水平定位
    if (constraints.left && constraints.right) {
      // 左右都固定：宽度自适应
      newX = margins.left;
      newWidth = newParentWidth - margins.left - margins.right;
    } else if (constraints.left) {
      // 左固定
      newX = margins.left;
    } else if (constraints.right) {
      // 右固定
      newX = newParentWidth - margins.right - newWidth;
    } else if (constraints.centerX) {
      // 水平居中
      newX = (newParentWidth - newWidth) / 2;
    } else {
      // 默认：左固定
      newX = margins.left;
    }
  } else {
    // 非缩放约束：尺寸保持不变或根据边距调整
    if (constraints.left && constraints.right) {
      // 左右都固定：宽度自适应
      newX = margins.left;
      newWidth = newParentWidth - margins.left - margins.right;
    } else if (constraints.left) {
      // 左固定
      newX = margins.left;
    } else if (constraints.right) {
      // 右固定
      newX = newParentWidth - margins.right - object.originalWidth;
    } else if (constraints.centerX) {
      // 水平居中
      newX = (newParentWidth - object.originalWidth) / 2;
    } else {
      // 默认：左固定
      newX = margins.left;
    }
  }
  
  // 垂直方向约束处理
  if (constraints.scale) {
    // 缩放约束：尺寸按比例缩放
    newHeight = object.originalHeight * scaleY;
    
    // 垂直定位
    if (constraints.top && constraints.bottom) {
      // 上下都固定：高度自适应
      newY = margins.top;
      newHeight = newParentHeight - margins.top - margins.bottom;
    } else if (constraints.top) {
      // 上固定
      newY = margins.top;
    } else if (constraints.bottom) {
      // 下固定
      newY = newParentHeight - margins.bottom - newHeight;
    } else if (constraints.centerY) {
      // 垂直居中
      newY = (newParentHeight - newHeight) / 2;
    } else {
      // 默认：上固定
      newY = margins.top;
    }
  } else {
    // 非缩放约束：尺寸保持不变或根据边距调整
    if (constraints.top && constraints.bottom) {
      // 上下都固定：高度自适应
      newY = margins.top;
      newHeight = newParentHeight - margins.top - margins.bottom;
    } else if (constraints.top) {
      // 上固定
      newY = margins.top;
    } else if (constraints.bottom) {
      // 下固定
      newY = newParentHeight - margins.bottom - object.originalHeight;
    } else if (constraints.centerY) {
      // 垂直居中
      newY = (newParentHeight - object.originalHeight) / 2;
    } else {
      // 默认：上固定
      newY = margins.top;
    }
  }
  
  return {
    x: Math.round(newX * 100) / 100,
    y: Math.round(newY * 100) / 100,
    width: Math.round(newWidth * 100) / 100,
    height: Math.round(newHeight * 100) / 100,
  };
}

/**
 * 当父容器尺寸变化时，更新所有子对象的位置和尺寸
 * @param objects 所有对象数组
 * @param parentId 父容器 ID
 * @param newParentWidth 父容器新宽度
 * @param newParentHeight 父容器新高度
 * @returns 更新后的对象数组
 */
export function updateChildrenOnParentResize(
  objects: LayoutObject[],
  parentId: string,
  newParentWidth: number,
  newParentHeight: number
): LayoutObject[] {
  const parent = objects.find(obj => obj.id === parentId);
  if (!parent || parent.type !== 'frame') {
    return objects;
  }
  
  return objects.map(obj => {
    if (obj.parentId === parentId) {
      const { x, y, width, height } = applyConstraints(
        obj,
        parent,
        newParentWidth,
        newParentHeight
      );
      return { ...obj, x, y, width, height };
    }
    return obj;
  });
}

/**
 * 检查点是否在对象内部
 * @param x 点的 X 坐标
 * @param y 点的 Y 坐标
 * @param object 对象
 * @returns 是否在对象内部
 */
export function isPointInObject(
  x: number,
  y: number,
  object: LayoutObject
): boolean {
  return (
    x >= object.x &&
    x <= object.x + object.width &&
    y >= object.y &&
    y <= object.y + object.height
  );
}

/**
 * 检查对象是否在另一个对象内部
 * @param child 子对象
 * @param parent 父对象
 * @returns 是否在父对象内部
 */
export function isObjectInParent(
  child: LayoutObject,
  parent: LayoutObject
): boolean {
  return (
    child.x >= parent.x &&
    child.y >= parent.y &&
    child.x + child.width <= parent.x + parent.width &&
    child.y + child.height <= parent.y + parent.height
  );
}

/**
 * 获取对象的边界框
 * @param object 对象
 * @returns 边界框
 */
export function getBoundingBox(object: LayoutObject): {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
} {
  return {
    left: object.x,
    top: object.y,
    right: object.x + object.width,
    bottom: object.y + object.height,
    width: object.width,
    height: object.height,
  };
}

/**
 * 计算对象与父容器之间的距离
 * @param object 对象
 * @param parent 父容器
 * @returns 各方向距离
 */
export function calculateDistancesToParent(
  object: LayoutObject,
  parent: LayoutObject
): { left: number; right: number; top: number; bottom: number } {
  return {
    left: object.x - parent.x,
    right: (parent.x + parent.width) - (object.x + object.width),
    top: object.y - parent.y,
    bottom: (parent.y + parent.height) - (object.y + object.height),
  };
}
