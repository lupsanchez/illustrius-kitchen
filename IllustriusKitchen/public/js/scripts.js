document.addEventListener('DOMContentLoaded', (event) => 
  {
    if(document.querySelector("#recipeName"))
    {
    let randomPictureCheck = document.querySelector("#randomPictureCheck");
    let recipeImage = document.querySelector("#recipeImage");
    let recipeImageText = document.querySelector("#recipeImageText");
    randomPictureCheck.addEventListener('change', function() {
      if(this.checked) {
        recipeImage.style.display = 'none';
        recipeImage.value = '';
        recipeImageText.style.display = 'none';
      } else {
        recipeImage.style.display = 'block';
        recipeImage.value = '';
        recipeImageText.style.display = 'block';
      }
    });
    }
    
    if(document.querySelector("#login-page-button"))
    {
    document.querySelector('#login-page-button').addEventListener('click', function() {
      window.location.href = '/';
    });
    }
    if(document.querySelector("#createAccount-page-button"))
    {
    document.querySelector('#createAccount-page-button').addEventListener('click', function() {
      window.location.href = '/createAccount';
    });
    }

    //Side-menu 
    document.querySelector('.open-menu-button').addEventListener('click', function() {
      document.getElementById('side-menu').style.width = '250px';
      document.querySelector('main').style.marginLeft = '250px';
    });

    document.querySelector('.close-menu-button').addEventListener('click', function(){
      document.getElementById('side-menu').style.width = '0';
      document.querySelector('main').style.marginLeft = 'auto';
    })
  })



