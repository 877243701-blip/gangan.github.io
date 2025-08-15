$(function () {
  // 全局对象，用于暴露方法
  var $dc = window.$dc || {};
  window.$dc = $dc;

  // 存储所有菜单分类数据
  var allCategories = [];

  // 加载首页内容
  $dc.loadHomePage = function () {
    // 加载首页片段
    $ajaxUtils.sendGetRequest(
      'snippets/home-snippet.html',
      function (homeHtml) {
        var $mainContent = $('#main-content');
        $mainContent.html(homeHtml);

        // 加载所有菜单分类，用于随机选择
        loadAllCategories(function () {
          // 替换占位符为随机分类的short_name
          replaceRandomCategoryPlaceholder();
        });
      },
      false // 不需要解析为JSON
    );
  };

  // 加载所有菜单分类数据
  function loadAllCategories(callback) {
    $ajaxUtils.sendGetRequest(
      'data/categories.json', // 假设分类数据在这个路径（根据实际项目调整）
      function (categories) {
        allCategories = categories;
        callback();
      }
    );
  }

  // 替换页面中的{{randomCategoryShortName}}占位符
  function replaceRandomCategoryPlaceholder() {
    if (allCategories.length === 0) return;

    // 随机选择一个分类
    var randomIndex = Math.floor(Math.random() * allCategories.length);
    var randomCategory = allCategories[randomIndex];
    var randomShortName = randomCategory.short_name;

    // 替换Specials链接中的占位符
    var $specialsLink = $('a[onclick*="loadMenuItems({{randomCategoryShortName}})"]');
    if ($specialsLink.length) {
      var newOnClick = $specialsLink.attr('onclick').replace('{{randomCategoryShortName}}', "'" + randomShortName + "'");
      $specialsLink.attr('onclick', newOnClick);
    }
  }

  // 加载菜单分类页面（原有逻辑，保持不变）
  $dc.loadMenuCategories = function () {
    $ajaxUtils.sendGetRequest(
      'snippets/categories-title-snippet.html',
      function (categoriesTitleHtml) {
        $ajaxUtils.sendGetRequest(
          'data/categories.json',
          function (categories) {
            var categoriesViewHtml = buildCategoriesViewHtml(categoriesTitleHtml, categories);
            $('#main-content').html(categoriesViewHtml);
          }
        );
      },
      false
    );
  };

  // 加载指定分类的菜单项目（原有逻辑，保持不变）
  $dc.loadMenuItems = function (categoryShortName) {
    $ajaxUtils.sendGetRequest(
      'data/menu_items/' + categoryShortName + '.json',
      function (menuItems) {
        var menuItemsViewHtml = buildMenuItemsViewHtml(menuItems);
        $('#main-content').html(menuItemsViewHtml);
      }
    );
  };

  // 构建分类列表HTML（原有逻辑，保持不变）
  function buildCategoriesViewHtml(categoriesTitleHtml, categories) {
    var categoriesHtml = categoriesTitleHtml;
    categoriesHtml += '<div class="row">';

    for (var i = 0; i < categories.length; i++) {
      var category = categories[i];
      var categoryHtml = $('#category-snippet').html()
        .replace('{{short_name}}', category.short_name)
        .replace('{{name}}', category.name)
        .replace('{{short_name}}', category.short_name); // 图片路径中的short_name
      categoriesHtml += categoryHtml;
    }

    categoriesHtml += '</div>';
    return categoriesHtml;
  }

  // 构建菜单项目HTML（原有逻辑，保持不变）
  function buildMenuItemsViewHtml(menuItems) {
    var menuItemsTitleHtml = $('#menu-items-title').html()
      .replace('{{name}}', menuItems.category.name)
      .replace('{{special_instructions}}', menuItems.category.special_instructions);

    var menuItemsHtml = menuItemsTitleHtml;
    menuItemsHtml += '<div class="row">';

    for (var i = 0; i < menuItems.menu_items.length; i++) {
      var item = menuItems.menu_items[i];
      var itemHtml = $('#menu-item').html()
        .replace('{{short_name}}', item.short_name)
        .replace('{{catShortName}}', menuItems.category.short_name)
        .replace('{{name}}', item.name)
        .replace('{{description}}', item.description)
        .replace('{{price_small}}', item.price_small || '')
        .replace('{{small_portion_name}}', item.small_portion_name || '')
        .replace('{{price_large}}', item.price_large || '')
        .replace('{{large_portion_name}}', item.large_portion_name || '');
      menuItemsHtml += itemHtml;
    }

    menuItemsHtml += '</div>';
    return menuItemsHtml;
  }

  // 初始加载首页
  $dc.loadHomePage();
});