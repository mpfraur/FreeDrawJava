
package com.example.demo.services;

import com.example.demo.model.Draw;
import com.example.demo.model.Drawings;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    //private final UserRepository userRepository = new UserRepositoryImpl();

    @Autowired
    private UserRepository userRepository;

    public User createUser(String username, String password) {
        if (doesUserExist(username)) {
            throw new IllegalArgumentException("Username already exists");
        }

        User newUser = new User(username, password);

        return userRepository.save(newUser);
    }

    public List<User> getAllUsers() {
        return userRepository.getAllUsersFromDatabase();
    }

    public boolean doesUserExist(String username) {
        return userRepository.getAllUsersFromDatabase().stream().anyMatch(existingUser -> existingUser.getUsername().equals(username));
    }

    public boolean authenticated(String username, String password) {
        User user;
        User fetchedUser;

        if (!doesUserExist(username)) {
            return false;
        } else {
            user = new User(username, password);
            fetchedUser = userRepository.getAllUsersHashMap().get(user.getUsername());
        }

        return fetchedUser != null && user.getPassword().equals(fetchedUser.getPassword());
    }

    public void createNewDrawing(User user, Drawings drawings) {
        user.getDrawingList().add(drawings);
    }


    public void deleteDrawing(User user, int drawingID) {
        for (int i = user.getDrawingList().size() - 1; i >= 0; i--) {
            if (user.getDrawingList().get(i).getID() == drawingID) {
                user.getDrawingList().remove(i);
                break;
            }
        }
    }


    public void updateDrawing(User user, int drawingID, List<Draw> data) {
        for (int i = 0; i < user.getDrawingList().size(); i++) {
            if (user.getDrawingList().get(i).getID() == drawingID) {
                user.getDrawingList().get(i).setContent(data);
            }
        }
    }

    public User getUserByUsername(String name) {
        List<User> repo = userRepository.getAllUsersFromDatabase();
        for (int i = 0; i < repo.size(); i++) {
            if (repo.get(i).getUsername().equals(name)) {
                return repo.get(i);
            }
        }
        return null;
    }

    public boolean doesThisUserAlreadyExist(String username) {
        User user = getUserByUsername(username);
        return user != null;
    }

    public User getUserByID(int id) {
        List<User> users = userRepository.getAllUsersFromDatabase();
        User retUser = users.stream().filter(u -> u.getId() == id).findFirst().orElse(null);
        return retUser;
    }

    public List<User> getAllUsersAcceptOne(int userId) {
        List<User> users = userRepository.getAllUsersFromDatabase();
        users.removeIf(user -> user.getId() == userId);
        return users;
    }


}
