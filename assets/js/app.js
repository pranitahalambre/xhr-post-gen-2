const cl = console.log;

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');

const postContainer = document.getElementById('postContainer');
const spinner = document.getElementById('spinner');

let postArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon,
        timer: 3000,
        showConfirmButton: false
    });
}

function makeApiCall({
    method = 'GET',
    url,
    body = null,
    showLoader = true,
    successCallback,
    errorCallback
}) {

    if (showLoader) {
        spinner.classList.remove('d-none');
    }

    const xhr = new XMLHttpRequest();

    xhr.open(method, url, true);

    if (body) {
        xhr.setRequestHeader(
            'Content-Type',
            'application/json; charset=UTF-8'
        );
    }

    xhr.send(body ? JSON.stringify(body) : null);

    xhr.onload = function () {

        if (showLoader) {
            spinner.classList.add('d-none');
        }

        if (xhr.status >= 200 && xhr.status <= 299) {

            let response = null;

            try {
                response = xhr.responseText
                    ? JSON.parse(xhr.responseText)
                    : null;
            } catch (err) {
                response = xhr.responseText;
            }

            if (typeof successCallback === 'function') {
                successCallback(response);
            }

        } else {

            if (typeof errorCallback === 'function') {
                errorCallback(xhr);
            } else {
                snackbar('Something went wrong', 'error');
            }
        }
    };

    xhr.onerror = function () {

        if (showLoader) {
            spinner.classList.add('d-none');
        }

        if (typeof errorCallback === 'function') {
            errorCallback(xhr);
        } else {
            snackbar('Network Error', 'error');
        }
    };
}

function getPostCard(post) {

    return `
        <div class="card h-100">
            <div class="card-header">
                <h3 title="${post.title}">
                    ${post.title}
                </h3>
            </div>

            <div class="card-body">
                <p>${post.body}</p>
            </div>

            <div class="card-footer d-flex justify-content-between">

                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">
                    Edit
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                </button>

            </div>
        </div>
    `;
}


function createPostCards(arr) {

    let result = '';

    arr.forEach(post => {

        result += `
            <div class="col-md-3 mb-3" id="${post.id}">
                ${getPostCard(post)}
            </div>
        `;
    });

    postContainer.innerHTML = result;
}


function fetchPosts() {

    makeApiCall({
        method: 'GET',
        url: POST_URL,

        successCallback: (data) => {

            postArr = data;

            createPostCards([...data].reverse());
        },

        errorCallback: () => {
            snackbar('Failed to fetch posts', 'error');
        }
    });
}


function onPostSubmit(eve) {

    eve.preventDefault();

    const postObj = {
        title: titleControl.value.trim(),
        body: bodyControl.value.trim(),
        userId: userIdControl.value.trim()
    };

    makeApiCall({
        method: 'POST',
        url: POST_URL,
        body: postObj,

        successCallback: (res) => {

            const col = document.createElement('div');

            col.className = 'col-md-3 mb-3';
            col.id = res.id;

            col.innerHTML = getPostCard(postObj);

            postContainer.prepend(col);

            postForm.reset();

            snackbar('Post Added Successfully', 'success');
        },

        errorCallback: () => {
            snackbar('Failed to add post', 'error');
        }
    });
}

function onEdit(ele) {

    const editId = ele.closest('.col-md-3').id;

    localStorage.setItem('EDIT_ID', editId);

    makeApiCall({
        method: 'GET',
        url: `${POST_URL}/${editId}`,

        successCallback: (data) => {

            titleControl.value = data.title;
            bodyControl.value = data.body;
            userIdControl.value = data.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');

            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        },

        errorCallback: () => {
            snackbar('Failed to fetch post', 'error');
        }
    });
}


function onPostUpdate() {

    const updateId = localStorage.getItem('EDIT_ID');

    if (!updateId) {
        snackbar('No post selected', 'warning');
        return;
    }

    const updatedObj = {
        title: titleControl.value.trim(),
        body: bodyControl.value.trim(),
        userId: userIdControl.value.trim(),
        id: updateId
    };

    makeApiCall({
        method: 'PATCH',
        url: `${POST_URL}/${updateId}`,
        body: updatedObj,

        successCallback: () => {

            const col = document.getElementById(updateId);

            col.querySelector('.card-header h3').innerText =
                updatedObj.title;

            col.querySelector('.card-header h3').title =
                updatedObj.title;

            col.querySelector('.card-body p').innerText =
                updatedObj.body;

            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');

            localStorage.removeItem('EDIT_ID');

            snackbar('Post Updated Successfully', 'success');
        },

        errorCallback: () => {
            snackbar('Failed to update post', 'error');
        }
    });
}

function onRemove(ele) {

    const removeId = ele.closest('.col-md-3').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'You want to delete this post!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete it!'
    }).then(result => {

        if (result.isConfirmed) {

            makeApiCall({
                method: 'DELETE',
                url: `${POST_URL}/${removeId}`,

                successCallback: () => {

                    ele.closest('.col-md-3').remove();

                    snackbar(
                        'Post Deleted Successfully',
                        'success'
                    );
                },

                errorCallback: () => {
                    snackbar('Failed to delete post', 'error');
                }
            });
        }
    });
}

postForm.addEventListener('submit', onPostSubmit);

updatePostBtn.addEventListener('click', onPostUpdate);
fetchPosts();