package com.example.demo.controller;

import com.example.demo.DTO.UserDrawingDTO;
import com.example.demo.model.DrawingObject;
import com.example.demo.model.Drawing_versionObject;
import com.example.demo.model.User;
import com.example.demo.services.DrawingObjectService;
import com.example.demo.services.DrawingService;
import com.example.demo.services.GalleryService;
import com.example.demo.services.UserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@Controller
@RequestMapping("/galleries")
public class GalleryController {

    @Autowired
    private DrawingService drawingService;

    @Autowired
    private UserService userService;

    @Autowired
    private GalleryService galleryService;

    @Autowired
    private DrawingObjectService drawingObjectService;

    @GetMapping("/list")
    public String listAllUserDrawings(Model model, HttpSession session) {
        String username = (String) session.getAttribute("username");
        User user = userService.getUserByUsername(username);
        if (user == null) {
            return "redirect:/app/dashboard";
        }

        List<DrawingObject> otherUsersDrawings = drawingObjectService.fetchAllPublicDrawings();
        List<UserDrawingDTO> userDrawingDTOlist = drawingObjectService.parseDTODrawingList(otherUsersDrawings);
        model.addAttribute("drawingsList", userDrawingDTOlist);
        model.addAttribute("amountOfDraws", userDrawingDTOlist);
        model.addAttribute("ownerUsername", userDrawingDTOlist);
        return "galleries/list";
    }

    @GetMapping("/canvaview/{id}")
    public String getDrawingController(HttpSession session, @PathVariable("id") int id, Model model) {
        String username = (String) session.getAttribute("username");
        User user = userService.getUserByUsername(username);
        DrawingObject fetchedDrawing = drawingObjectService.getDrawingByID(id);
        if (fetchedDrawing == null) return "redirect:/app/dashboard";
        Drawing_versionObject version = drawingObjectService.fetchLatestVersion(id);
        boolean authorized = fetchedDrawing.getUser_id() == user.getId() || drawingObjectService.checkForPermissionReadByUser(user.getId(), fetchedDrawing.getDrawing_id()) || fetchedDrawing.getStatus().name().equals("PUBLIC");
        if (!authorized) {
            System.out.println("User : " + user.getUsername() + " WAS NOT authorized for Drawing ID : " + fetchedDrawing.getDrawing_id());
            return "redirect:/app/dashboard";
        }

        String jsonDataDrawing = "";

        if (version != null && version.getDrawing_data() != null) {
            jsonDataDrawing = version.getDrawing_data();
        }

        model.addAttribute("json_data_view", jsonDataDrawing);
        model.addAttribute("drawingID", id);
        return "galleries/canvaview";
    }

    @GetMapping("/versions/{drawingId}")
    public String getVersionsList(@PathVariable("drawingId") int drawingId, Model model, HttpSession session) {
        User user = userService.getUserByUsername((String) session.getAttribute("username"));
        DrawingObject drawing = drawingObjectService.getDrawingByID(drawingId);
        if (user == null || drawing == null) return "redirect:/app/dashboard";
        List<Drawing_versionObject> versions = drawingObjectService.getAllDrawingVersions(drawingId);
        if (versions == null) return "redirect:/app/dashboard";
        boolean isAuthorizedRead = drawingObjectService.checkForPermissionReadByUser(user.getId(), drawingId);
        boolean isAuthorizedWrite = drawingObjectService.checkForPermissionWriteByUser(user.getId(), drawingId);
        boolean isOwner = (user.getId() == drawingId);

        if (isAuthorizedRead || isAuthorizedWrite || isOwner) {
            model.addAttribute("drawing", drawing);
            model.addAttribute("versions", versions);
        }

        return "galleries/versions";
    }

    @GetMapping("/preview/{drawingId}")
    public String getPreviewVersionController(@PathVariable("drawingId") int drawingId, @RequestParam("versionId") int versionId, HttpSession session, Model model) {
        User user = userService.getUserByUsername((String) session.getAttribute("username"));
        DrawingObject drawing = drawingObjectService.getDrawingByID(drawingId);
        Drawing_versionObject version = drawingObjectService.getVersionByID(versionId, drawingId);
        if (user == null || drawing == null || version == null) return "redirect:/app/dashboard";

        boolean isAuthorizedRead = drawingObjectService.checkForPermissionReadByUser(user.getId(), drawingId);
        boolean isAuthorizedWrite = drawingObjectService.checkForPermissionWriteByUser(user.getId(), drawingId);
        boolean isOwner = (user.getId() == drawing.getUser_id());

        if (!(isAuthorizedRead || isAuthorizedWrite || isOwner)) {
            return "redirect:/app/dashboard";
        }

        String jsonDataDrawing = version.getDrawing_data() != null ? version.getDrawing_data() : "";

        model.addAttribute("json_data_view", jsonDataDrawing);
        model.addAttribute("drawingID", drawingId);
        model.addAttribute("versionID", versionId);
        return "galleries/preview";
    }


}
