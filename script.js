
const usersURL = "https://jsonplaceholder.typicode.com/users";
const postsURL = "https://jsonplaceholder.typicode.com/posts";
const commentsURL = "https://jsonplaceholder.typicode.com/comments";

let users = [];
let posts = [];
let comments = [];

let likes = {};
let retweets = {};
let currentUser = null;

// HTML elements
const feed = document.getElementById("feed");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const tweetInput = document.getElementById("tweetInput");
const counter = document.getElementById("counter");

// Count characters
tweetInput.addEventListener("input", function () {
    counter.textContent = tweetInput.value.length + " / 280";
});

// Load the website
async function loadWebsite() {
    try {
        loading.style.display = "block";
        error.textContent = "";

        let userResponse = await fetch(usersURL);
        let postResponse = await fetch(postsURL);
        let commentResponse = await fetch(commentsURL);

        users = await userResponse.json();
        posts = await postResponse.json();
        comments = await commentResponse.json();

        // Use the first user as the logged in user
        currentUser = users[0];

        showPosts();
        showSuggestions();

    } catch (err) {
        error.textContent = "Sorry, something went wrong while loading.";
    }

    loading.style.display = "none";
}

// Find a user
function getUser(userId) {
    for (let i = 0; i < users.length; i++) {
        if (users[i].id === userId) {
            return users[i];
        }
    }

    return null;
}

// Get initials from a name
function getInitials(name) {
    let words = name.split(" ");
    let letters = "";

    for (let i = 0; i < words.length; i++) {
        letters += words[i][0];
    }

    return letters.substring(0, 2).toUpperCase();
}

// Show all posts
function showPosts() {
    document.getElementById("pageTitle").textContent = "Home";

    feed.classList.remove("hidden");
    document.getElementById("profile").classList.add("hidden");

    feed.innerHTML = "";

    for (let i = 0; i < posts.length; i++) {
        let post = posts[i];
        let user = getUser(post.userId);

        if (user == null) {
            continue;
        }

        // Start likes and retweets at zero
        if (likes[post.id] == undefined) {
            likes[post.id] = 0;
        }

        if (retweets[post.id] == undefined) {
            retweets[post.id] = 0;
        }

        let postComments = [];

        for (let j = 0; j < comments.length; j++) {
            if (comments[j].postId === post.id) {
                postComments.push(comments[j]);
            }
        }

        let postDiv = document.createElement("article");
        postDiv.className = "post";

        postDiv.innerHTML = `
            <div class="postTop">

                <div class="avatar" onclick="showProfile(${user.id})">
                    ${getInitials(user.name)}
                </div>

                <div>
                    <span class="postName" onclick="showProfile(${user.id})">
                        ${user.name}
                    </span>

                    <span class="username">
                        @${user.username}
                    </span>
                </div>

            </div>

            <div class="postText">
                <strong>${post.title}</strong>

                <br><br>

                ${post.body}
            </div>

            <div class="postButtons">

                <button onclick="toggleComments(${post.id})">
                     Comments (${postComments.length})
                </button>

                <button onclick="likePost(${post.id})">
                     Like ${likes[post.id]}
                </button>

                <button onclick="retweetPost(${post.id})">
                    Retweet ${retweets[post.id]}
                </button>

                <button onclick="summarizePost(${post.id})">
                     Summarize
                </button>

            </div>

            <div 
                id="comments-${post.id}" 
                class="comments" 
                style="display:none;">
            </div>
        `;

        feed.appendChild(postDiv);
    }
}

// Show comments
function toggleComments(postId) {
    let box = document.getElementById("comments-" + postId);

    if (box.style.display === "block") {
        box.style.display = "none";
        return;
    }

    box.innerHTML = "";

    for (let i = 0; i < comments.length; i++) {

        if (comments[i].postId === postId) {

            let commentDiv = document.createElement("div");

            commentDiv.className = "comment";

            commentDiv.innerHTML = `
                <strong>${comments[i].name}</strong>
                <br>
                ${comments[i].body}
            `;

            box.appendChild(commentDiv);
        }
    }

    box.style.display = "block";
}

// Like a post
function likePost(postId) {
    likes[postId]++;

    showPosts();
}

// Retweet a post
function retweetPost(postId) {
    retweets[postId]++;

    showPosts();
}

// Add a new post
function addTweet() {
    let text = tweetInput.value.trim();

    if (text === "") {
        alert("Please write something first.");
        return;
    }

    let newPost = {
        id: Date.now(),
        userId: currentUser.id,
        title: "",
        body: text
    };

    posts.unshift(newPost);

    tweetInput.value = "";

    counter.textContent = "0 / 280";

    showPosts();
}

// Show suggested users
function showSuggestions() {
    let suggestions = document.getElementById("suggestions");

    suggestions.innerHTML = "";

    for (let i = 0; i < 4 && i < users.length; i++) {

        suggestions.innerHTML += `
            <div class="followUser">

                <strong>${users[i].name}</strong>

                <br>

                <span>@${users[i].username}</span>

            </div>
        `;
    }
}

// Show a profile
function showProfile(userId) {

    let user = getUser(userId);

    if (user == null) {
        return;
    }

    feed.classList.add("hidden");

    document.getElementById("profile").classList.remove("hidden");

    document.getElementById("pageTitle").textContent = user.name;

    let userPosts = "";

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].userId === user.id) {

            userPosts += `
                <div class="post">

                    <div class="postText">

                        ${posts[i].title}

                        <br><br>

                        ${posts[i].body}

                    </div>

                </div>
            `;
        }
    }

    document.getElementById("profile").innerHTML = `

        <div class="cover"></div>

        <div class="profileInfo">

            <div class="bigAvatar">
                ${getInitials(user.name)}
            </div>

            <h2>${user.name}</h2>

            <p>@${user.username}</p>

            <p>
                JavaScript learner who likes building small projects.
            </p>

            <p>
                 Works at ${user.company.name}
            </p>

            <p>
                 ${user.address.city}
            </p>

            <p>
                 ${user.website}
            </p>

            <p>
                 ${user.email}
            </p>

            <p>
                <strong>214</strong> Following
                &nbsp;&nbsp;
                <strong>1,830</strong> Followers
            </p>

            <button 
                class="followButton" 
                onclick="followUser()">
                Follow
            </button>

        </div>

        <h3 style="padding:20px">
            Posts by ${user.name}
        </h3>

        ${userPosts}
    `;
}

// Follow a user
function followUser() {
    alert("You are now following this user!");
}

// Go to home
function showHome() {
    showPosts();
}

// Show my profile
function showMyProfile() {
    showProfile(currentUser.id);
}

// Open AI box
function openAI() {
    document
        .getElementById("aiBox")
        .classList
        .remove("hidden");
}

// Close AI box
function closeAI() {
    document
        .getElementById("aiBox")
        .classList
        .add("hidden");
}

// Store AI messages
let chatHistory = [
    {
        role: "system",
        content: "You are a helpful assistant for a simple Twitter clone."
    }
];

// Send a message to AI
async function sendAI() {

    let input = document.getElementById("aiInput");

    let message = input.value.trim();

    if (message === "") {
        return;
    }

    addChatMessage(message, "user");

    input.value = "";

    addChatMessage("Thinking...", "ai");

    try {

        chatHistory.push({
            role: "user",
            content: message
        });

        let response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer YOUR_OPENROUTER_API_KEY"
                },

                body: JSON.stringify({
                    model: "openrouter/free",
                    messages: chatHistory
                })
            }
        );

        if (!response.ok) {
            throw new Error("AI request failed");
        }

        let data = await response.json();

        let answer = data.choices[0].message.content;

        let messages = document.getElementById("chatMessages");

        // Remove the Thinking message
        if (messages.lastElementChild) {
            messages.lastElementChild.remove();
        }

        addChatMessage(answer, "ai");

        chatHistory.push({
            role: "assistant",
            content: answer
        });

    } catch (err) {

        let messages = document.getElementById("chatMessages");

        if (messages.lastElementChild) {
            messages.lastElementChild.remove();
        }

        addChatMessage(
            "The AI could not respond. Check your API key.",
            "ai"
        );
    }
}

// Add a message to the AI chat
function addChatMessage(text, type) {

    let messages = document.getElementById("chatMessages");

    let div = document.createElement("div");

    if (type === "user") {
        div.className = "userMessage";
    } else {
        div.className = "aiMessage";
    }

    div.textContent = text;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
}

// Summarize a post
function summarizePost(postId) {

    let post = null;

    for (let i = 0; i < posts.length; i++) {

        if (posts[i].id === postId) {
            post = posts[i];
            break;
        }
    }

    if (post == null) {
        return;
    }

    let commentText = "";

    for (let i = 0; i < comments.length; i++) {

        if (comments[i].postId === postId) {

            commentText += comments[i].body + "\n";
        }
    }

    let summaryRequest = `

Summarize this social media post.

Post:
${post.body}

Comments:
${commentText}

Give me a short and simple summary.

`;

    openAI();

    document.getElementById("aiInput").value = summaryRequest;
}

// Start the website
loadWebsite();