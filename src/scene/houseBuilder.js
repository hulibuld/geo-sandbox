// src/scene/houseBuilder.js —— 程序化民居几何：抬石基座、四坡挑檐瓦顶（翘脊）、嵌入式双面窗格、门廊雨棚。
import {
  BufferGeometry, BufferAttribute, BoxGeometry, Matrix4,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function trisGeometry(flat) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(flat), 3));
  g.computeVertexNormals();
  return g;
}

// 四坡瓦顶：四角挑檐外挑，正脊两端向上翘起。
function buildRoof() {
  const A = [-0.046, 0.044, -0.036];
  const B = [0.046, 0.044, -0.036];
  const C = [0.046, 0.044, 0.036];
  const D = [-0.046, 0.044, 0.036];
  const R0 = [-0.031, 0.083, 0];
  const RM = [0, 0.075, 0];
  const R1 = [0.031, 0.083, 0];
  const flat = [];
  const tri = (a, b, c) => flat.push(...a, ...b, ...c);
  tri(D, C, R1); tri(D, R1, RM); tri(D, RM, R0);
  tri(B, A, R0); tri(B, R0, RM); tri(B, RM, R1);
  tri(A, D, R0); tri(C, B, R1);
  return trisGeometry(flat);
}

function buildRidgeCap() {
  const left = new BoxGeometry(0.034, 0.008, 0.014);
  left.applyMatrix4(new Matrix4().makeTranslation(-0.0155, 0.08, 0).multiply(new Matrix4().makeRotationZ(-0.253)));
  const right = new BoxGeometry(0.034, 0.008, 0.014);
  right.applyMatrix4(new Matrix4().makeTranslation(0.0155, 0.08, 0).multiply(new Matrix4().makeRotationZ(0.253)));
  return mergeGeometries([left, right], false);
}

function buildWindows() {
  const frontL = new BoxGeometry(0.014, 0.016, 0.004);
  frontL.translate(-0.024, 0.027, 0.0268);
  const frontR = new BoxGeometry(0.014, 0.016, 0.004);
  frontR.translate(0.024, 0.027, 0.0268);
  const sideR = new BoxGeometry(0.004, 0.016, 0.014);
  sideR.translate(0.0348, 0.027, 0);
  const sideL = new BoxGeometry(0.004, 0.016, 0.014);
  sideL.translate(-0.0348, 0.027, 0);
  return mergeGeometries([frontL, frontR, sideR, sideL], false);
}

function buildPorch() {
  const canopy = new BoxGeometry(0.038, 0.004, 0.02);
  canopy.applyMatrix4(new Matrix4().makeTranslation(0, 0.042, 0.038).multiply(new Matrix4().makeRotationX(0.3)));
  const postL = new BoxGeometry(0.004, 0.03, 0.004);
  postL.translate(-0.015, 0.021, 0.045);
  const postR = new BoxGeometry(0.004, 0.03, 0.004);
  postR.translate(0.015, 0.021, 0.045);
  return mergeGeometries([canopy, postL, postR], false);
}

export function buildHouseGeometries() {
  const wall = new BoxGeometry(0.072, 0.044, 0.056);
  wall.translate(0, 0.022, 0);
  const base = new BoxGeometry(0.084, 0.09, 0.068);
  base.translate(0, -0.026, 0);
  const door = new BoxGeometry(0.016, 0.03, 0.004);
  door.translate(0, 0.015, 0.0275);
  const chimney = new BoxGeometry(0.012, 0.032, 0.012);
  chimney.translate(0.024, 0.086, 0);
  return {
    wall, base, door, chimney,
    roof: buildRoof(),
    ridge: buildRidgeCap(),
    windows: buildWindows(),
    porch: buildPorch(),
  };
}
