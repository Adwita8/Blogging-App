console.log("script loaded");

document.addEventListener('DOMContentLoaded', function(){

    console.log("DOM ready");

    const allButtons = document.querySelectorAll('.searchBtn');
    const searchBar = document.querySelector('.searchBar');
    const searchInput = document.getElementById('searchInput');
    const searchClose = document.getElementById('searchClose');

    console.log("Buttons found", allButtons.length);
    console.log('searchBar found:', searchBar);

    for(var i = 0; i<allButtons.length; i++)
    {
        allButtons[i].addEventListener('click', function(){
            searchBar.style.visibility = 'visible';
            searchBar.classList.add('open');
            this.setAttribute('aria-expanded', 'true');
            searchInput.focus();
        })
    }

    searchClose.addEventListener('click', function(){
    searchBar.style.visibility = 'hidden';
    searchBar.classList.remove('open');
});
});