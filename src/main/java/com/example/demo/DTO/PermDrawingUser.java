package com.example.demo.DTO;

import com.example.demo.model.DrawingObject;
import com.example.demo.model.PermissionsObject;
import com.example.demo.model.User;

public record PermDrawingUser(User user, DrawingObject drawingObject, PermissionsObject.PermissionType perm) {
}