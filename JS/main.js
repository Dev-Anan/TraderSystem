    function toggleMobileMenu() {
        const menu = document.getElementById('mobile-menu-list');
        const body = document.body;

        menu.classList.toggle('is-open');

        // (Optional) ป้องกันการ Scroll ด้านหลังเมื่อเมนูเปิดอยู่
        if (menu.classList.contains('is-open')) {
            body.style.overflow = 'hidden';
        } else {
            body.style.overflow = 'auto';
        }
    }
    window.onload = function () {
        window.setTimeout(fadeout, 500);
    }

    function fadeout() {
        document.querySelector('.preloader').style.opacity = '0';
        document.querySelector('.preloader').style.display = 'none';
    }
    let allQuotes = []; 
    let activeCategoryFilter = ''; 
    // ฟังก์ชันตรวจสอบว่าเป็นอุปกรณ์มือถือหรือไม่ (เพื่อใช้ในการกำหนดพฤติกรรม)
    function isMobileDevice() {
        const userAgent = navigator.userAgent.toLowerCase();
        const isMobileUA = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
        const isSmallScreen = window.innerWidth <= 768; 
        return isMobileUA || isSmallScreen;
    }

    // --- UTILITY FUNCTIONS ---

    function openModal(id) {
        document.getElementById(id).style.display = 'block';
        if (isMobileDevice()) {
            document.getElementById('quoteText').focus();
        }
    }

    function closeModal(id) {
        document.getElementById(id).style.display = 'none';
    }

    // ปิด Modal เมื่อคลิกนอก Modal
    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = "none";
        }
    }
    
    // ฟังก์ชันเปิด/ปิดเมนู Popover
    // ฟังก์ชันเปิด/ปิดเมนู Popover
    function toggleOptionsMenu(button, event) {
        event.stopPropagation(); // ป้องกันการปิดเมนูทันทีเมื่อคลิกปุ่ม
        
        // 1. ค้นหาเมนู (Element ถัดไปของปุ่มที่ถูกคลิก หรือ Element ลูกที่มี Class 'options-menu')
        // สมมติว่า options-menu อยู่ใน Parent Node เดียวกับปุ่ม
        const menu = button.parentNode.querySelector('.options-menu'); 
        
        if (!menu) return; // หากไม่พบเมนู ให้หยุดทำงาน

        // 2. ปิดเมนูอื่นๆ ทั้งหมดก่อน
        document.querySelectorAll('.options-menu').forEach(m => {
            if (m !== menu) { // ถ้าไม่ใช่เมนูที่กำลังจะเปิด/ปิด ให้ปิดมัน
                m.classList.remove('active');
            }
        });

        // 3. เปิด/ปิดเมนูที่ถูกคลิก
        menu.classList.toggle('active');
    }

    // ปิดเมนูเมื่อคลิกนอกเมนู
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.edit-btn-top-container')) {
            document.querySelectorAll('.options-menu').forEach(m => m.classList.remove('active'));
        }
    });

    // --- DATA HANDLING (RENDER/LOAD) ---

    function renderSkeleton(count) {
        const container = document.getElementById('quotesContainer');
        container.innerHTML = '';

        const skeletonHTML = `
          <div class="card skeleton" style="height: 250px;">
            
            <div class="metadata" style="margin-bottom: 15px;"> 
              // <div class="profile-icon"></div> 
              
              <div class="header-text-group">
                <div class="skeleton-line skeleton-line-short" style="width: 50%; height: 0.9em; margin-bottom: 5px;"></div>
                <div class="skeleton-line skeleton-line-short" style="width: 30%; height: 0.7em;"></div>
              </div>
            </div>
            
            <div style="flex-grow: 1; margin-bottom: 15px;"></div> 
            
            <div class="action-bar" style="margin-top: auto;">
                <div class="metadata" style="border-top: none; margin-bottom: 0;">
                    <div class="skeleton-line skeleton-line-short" style="width: 40%; height: 1em; border-radius: 5px; margin-bottom: 10px;"></div>
                </div>

                <div style="display: flex; justify-content: flex-start; gap: 15px;">
                    <div class="skeleton-line skeleton-line-short" style="width: 35%; height: 1.2em; border-radius: 10px;"></div>
                    <div class="skeleton-line skeleton-line-short" style="width: 35%; height: 1.2em; border-radius: 10px;"></div>
                </div>
            </div>
          </div>
        `;
        
        let htmlContent = '';
        const gridColumns = window.innerWidth >= 768 ? 2 : 1;
        for (let i = 0; i < gridColumns * 3; i++) { 
            htmlContent += skeletonHTML;
        }
        container.innerHTML = htmlContent;
    }

    /**
 * Escapes characters that are problematic in HTML attributes, 
 * especially within an onclick handler surrounded by single quotes.
 */
function escapeHtmlAttribute(s) {
    if (typeof s !== 'string') return s; // ไม่ต้องทำอะไรถ้าไม่ใช่ string
    return s.replace(/'/g, '\\\'') // Escape single quotes: ' -> \'
              .replace(/"/g, '&quot;') // Escape double quotes: " -> &quot; (หรือใช้ \\" ถ้าจำเป็น)
              .replace(/\n/g, '\\n') // Escape newline: \n -> \n
              .replace(/\r/g, ''); // ลบ carriage return
}


    function createCardHTML(quote) {
      console.log('createCardHTML List:', quote);
      const tagsHtml = quote.tags.split('#').filter(t => t.trim() !== '').map(tag => `<span>#${tag.trim()}</span>`).join('');
      const isLiked = (quote.likes || 0) > 0; 
      const likeClass = isLiked ? 'liked' : '';
      const likeText = `ถูกใจ (${quote.likes || 0})`;
      const commentTitleText = `แสดงความเห็น`
      
      
      let categoryClass = '';
      if (quote.category) {
          const categoryMap = {
              'การใช้ชีวิต': 'ชีวิต',
              'การเทรด': 'เทรด',
              'การพัฒนาตนเอง': 'พัฒนาตนเอง',
              'พัฒนาทักษะ': 'พัฒนาทักษะ'
          };
          categoryClass = categoryMap[quote.category] || '';
      }
      
      // const timestamp = quote.timestamp ? quote.timestamp.substring(0, 16) : 'N/A';
      let timestampDisplay = 'N/A';
        if (quote.timestamp) {
          try {
              const date = new Date(quote.timestamp);
              // ใช้ toLocaleString เพื่อแสดงวันที่และเวลาตามเขตเวลาของผู้ใช้
              timestampDisplay = date.toLocaleString('th-TH', { 
                  year: 'numeric', 
                  month: 'short', 
                  day: 'numeric', 
                  hour: '2-digit', 
                  minute: '2-digit' 
              }).replace('น.', ''); // ลบ 'น.' ออกเพื่อให้ดูสะอาดขึ้น
          } catch (e) {
              timestampDisplay = 'Invalid Date';
          }
        }
      // ใช้ฟังก์ชัน escapeHtmlAttribute เพื่อเตรียมข้อมูล
    const escapedId = escapeHtmlAttribute(quote.id);
    const escapedQuoteText = escapeHtmlAttribute(quote.quote);
    const escapedCategory = escapeHtmlAttribute(quote.category);
    // ตรวจสอบและเตรียม tags
    const escapedTags = escapeHtmlAttribute(quote.tags || ''); 
        
      const editParams = `'${quote.id}', '${escapedQuoteText}', '${escapedCategory}', '${escapedTags}'`;

      return `
        <div class="card ${categoryClass}" data-category="${quote.category}">
          
          <div class="edit-btn-top-container">
              <button class="edit-btn-top" onclick="toggleOptionsMenu(this, event)">
                ⋮
              </button>
              <div class="options-menu" id="optionsMenu_'${quote.id}'" onclick="event.stopPropagation()">
                  <button onclick="openEditModal(${editParams}); toggleOptionsMenu(this, event)">
                      <i class="fa fa-pencil-square-o" style="font-size: 1.1em;"></i> แก้ไข
                  </button>
                  <button class="delete" onclick="handleDeleteConfirmation('${quote.id}','${escapedQuoteText}'); closeAllOptionMenus(event);">
                      <i class="fa fa-trash" style="font-size: 1.1em;"></i> ลบ
                  </button>
              </div>
          </div>
          
          <div class="metadata">
            
            <div class="profile-icon"></div> 
            
            <div class="header-text-group">
                <div class="header-top-line">
                    ${quote.category} 
                    <span style="font-weight: 400; color: var(--ios-blue); margin-left: 5px; cursor: pointer;">• ติดตาม</span>
                </div>
                <p class="timestamp-text">${timestampDisplay} <span style="margin-left: 5px;">• 🔒</span></p> 
            </div>
          </div>
          
          <p class="quote-text">"${quote.quote}"</p>
          
          <div class="metadata" style="border-top: none; margin-bottom: 0;">
            <div class="tags">${tagsHtml}</div>
          </div>
          
          <div class="action-bar">
            <div class="action-btn" onclick="handleLike(this, '${quote.id}')">
              <i class="fa fa-heart like-icon ${likeClass}"></i>
              <span class="like-count">${likeText}</span>
            </div>
            <div class="action-btn" onclick="handleComment('${quote.id}', '${escapedQuoteText}')">
              <i class="fa fa-comments-o" style="font-size: 1.4em;"></i>${commentTitleText}
            </div>
          </div>
        </div>
      `;
    }

    // ฟังก์ชันนี้ใช้สำหรับปิดเมนูทั้งหมดเมื่อมีการเลือก action
    function closeAllOptionMenus(event) {
        // 1. ค้นหาเมนูที่ active ทั้งหมด
        document.querySelectorAll('.options-menu.active').forEach(menu => {
            // 2. ปิดเมนูนั้น
            menu.classList.remove('active');
        });
        if (event) event.stopPropagation();
    }

    // **ฟังก์ชันปิดเมนูเมื่อคลิกนอกพื้นที่ (สำคัญมาก)**
    document.addEventListener('click', function(event) {
        // ปิดเมนูทั้งหมดเมื่อคลิกนอกปุ่มเปิดเมนู
        if (!event.target.closest('.edit-btn-top-container')) {
            closeAllOptionMenus();
        }
    });

    function renderQuotes(quotes) {
        const container = document.getElementById('quotesContainer');
        container.innerHTML = '';
        if (!quotes || quotes.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: white;">ไม่พบคำคม</p>';
            return;
        }

        quotes.forEach(quote => {
            container.innerHTML += createCardHTML(quote);
        });
    }

    // --- FILTERING ---
    
    function populateFilters(quotes) {
      const filterBar = document.getElementById('filterBar');
      Array.from(filterBar.children).forEach(child => {
          if (child.dataset.filter !== 'all') child.remove();
      });
      
      const allButton = document.querySelector('.filter-item[data-filter="all"]');
      if (allButton) {
          allButton.classList.add('all');
      }

      const categoryMap = {
          'การใช้ชีวิต': 'ชีวิต',
          'การเทรด': 'เทรด',
          'การพัฒนาตนเอง': 'พัฒนาตนเอง',
          'พัฒนาทักษะ': 'พัฒนาทักษะ'
      };

      const uniqueCategories = [...new Set(quotes.map(q => q.category))].filter(Boolean).sort();
      
      uniqueCategories.forEach(cat => {
        const item = document.createElement('div');
        item.className = 'filter-item';
        item.textContent = cat;
        item.dataset.filter = cat;
        
        const categoryClass = categoryMap[cat] || '';
        if (categoryClass) {
            item.classList.add(categoryClass);
        }

        item.onclick = function() { filterByCategory(this, cat); };
        filterBar.appendChild(item);
      });
    }
    
    function filterByCategory(element, category) {
        document.querySelectorAll('.filter-item').forEach(el => {
            el.classList.remove('active');
        });
        
        element.classList.add('active');
        
        activeCategoryFilter = category;
        filterQuotes();
    }

    function filterQuotes() {
        let filtered = allQuotes;
        if (activeCategoryFilter !== '') {
            filtered = allQuotes.filter(quote => quote.category === activeCategoryFilter);
        }
        renderQuotes(filtered);
    }
    
    // --- APP SCRIPT CALLS ---

    function loadQuotes() {
        renderSkeleton(1); 
        google.script.run
            .withSuccessHandler(function(quotes) {
                allQuotes = quotes; 
                populateFilters(allQuotes);
                filterQuotes(); 
            })
            .withFailureHandler(function(error) {
                document.getElementById('quotesContainer').innerHTML = '<p style="text-align: center; color: red;">Failed to load quotes: ' + error + '</p>';
            })
            .getQuotes(); 
    }
    
    // Function for Post New Quote
    document.getElementById('postQuoteForm').addEventListener('submit', function(e) {
      e.preventDefault();
      
      const submitBtn = document.getElementById('postBtn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังโพสต์...';

      const formData = {
        quoteText: document.getElementById('quoteText').value,
        category: document.getElementById('categorySelect').value,
        tags: document.getElementById('tags').value,
      };

      google.script.run
        .withSuccessHandler(function(response) {
          showCustomAlert(response.message, 'success');
          closeModal('postModal'); 
          document.getElementById('postQuoteForm').reset();
          loadQuotes(); 
          submitBtn.disabled = false;
          submitBtn.textContent = 'โพสต์';
        })
        .withFailureHandler(function(error) {
          showCustomAlert("เกิดข้อผิดพลาดในการโพสต์: " + error, 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'โพสต์';
        })
        .postQuote(formData); 
    });

    // Function for Update Quote
    document.getElementById('editQuoteForm').addEventListener('submit', function(e) {
      e.preventDefault();
      
      const submitBtn = document.getElementById('updateBtn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึก...';
      
      const formData = {
        id: document.getElementById('editQuoteId').value,
        quoteText: document.getElementById('editQuoteText').value,
        category: document.getElementById('editCategorySelect').value,
        tags: document.getElementById('editTags').value,
      };

      google.script.run
        .withSuccessHandler(function(response) {
          showCustomAlert(response.message, 'success');
          closeModal('editModal'); 
          loadQuotes(); 
          submitBtn.disabled = false;
          submitBtn.textContent = 'บันทึก';
        })
        .withFailureHandler(function(error) {
          // alert("เกิดข้อผิดพลาดในการบันทึก: " + error);
          showCustomAlert("เกิดข้อผิดพลาดในการบันทึก: " + error, 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'บันทึก';
        })
        .updateQuote(formData); 
    });
    
    // ในส่วน <script> ของ Demo.html

/**
 * ฟังก์ชันเริ่มต้นการลบ: แทนที่ confirm() ด้วย showCustomConfirmation()
 * @param {string} quoteId - Firebase ID ของคำคมที่จะลบ
 */
function handleDeleteConfirmation(quoteId,quote) {
    // 1. ปิดเมนู Options ทั้งหมด
    closeAllOptionMenus(); 
    
    // 2. เรียกใช้ Custom Confirmation Box
    showCustomConfirmation(
        'ยืนยันการลบคำคม', // Title
        `คุณต้องการลบคำคม \n"${quote}"\n หรือไม่? การดำเนินการนี้ไม่สามารถยกเลิกได้`, // Message
        
        // 3. Callback Function: จะถูกเรียกเมื่อผู้ใช้กด "ตกลง"
        function() {
            handleDelete(quoteId); // เรียกฟังก์ชันลบจริง
        }
    );
}

/**
 * ฟังก์ชันเรียก Apps Script เพื่อทำการลบจริง
 * @param {string} quoteId - Firebase ID ของคำคมที่จะลบ
 */
function handleDelete(quoteId) {
    // showLoading(); // ถ้ามีฟังก์ชันแสดง Loading

    google.script.run
        .withSuccessHandler(function(response) {
            // hideLoading(); // ซ่อน Loading

            if (response.success) {
                showCustomAlert(response.message, 'success');
                
                // ลบ Card นั้นออกจาก DOM ทันที
                const cardElement = document.querySelector(`.card[data-id="${quoteId}"]`);
                if (cardElement) {
                    cardElement.remove();
                }
                
                // หากไม่มีฟังก์ชัน closeAllOptionMenus, อาจต้องเรียกตรงนี้
            } else {
                showCustomAlert('เกิดข้อผิดพลาดในการลบ: ' + response.message, 'error');
            }
        })
        .withFailureHandler(function(error) {
            // hideLoading();
            showCustomAlert('ล้มเหลวในการเชื่อมต่อกับ Server: ' + error, 'error');
        })
        .deleteQuote(quoteId); // <--- เรียกฟังก์ชันใน Code.gs
}

    /**
 * ฟังก์ชันเปิด Modal และเติมข้อมูลสำหรับแก้ไข
 * @param {string} id - ID ของโพสต์จาก Firebase
 * @param {string} quoteText - ข้อความคำคม
 * @param {string} category - หมวดหมู่
 * @param {string} tags - Tags
 */
function openEditModal(id, quoteText, category, tags) {
    // 1. ทำให้ Modal แสดง (ใช้ ID ที่คุณกำหนดคือ 'editModal')
    const modalElement = document.getElementById('editModal');
    if (modalElement) {
        modalElement.style.display = 'block'; // หรือเปลี่ยน Class ตามที่คุณใช้เปิด Modal
    }

    // 2. เติมข้อมูลลงใน Input Field
    
    // ตั้งค่า ID (Hidden Input)
    document.getElementById('editQuoteId').value = id;         
    
    // ตั้งค่า Quote Text
    document.getElementById('editQuoteText').value = quoteText;

    // ตั้งค่า Category
    // 🚨 แก้ไขตรงนี้: ใช้ ID ที่มีอยู่จริงใน HTML
    const categorySelect = document.getElementById('editCategorySelect');
    if (categorySelect) {
        categorySelect.value = category; 
    } else {
        console.error("Element ID 'editCategorySelect' not found!"); // ช่วยในการ Debug
    }
    
    // ตั้งค่า Tags
    document.getElementById('editTags').value = tags || '';

    if (isMobileDevice()){
      document.getElementById('editQuoteText').focus();
    }
}

    // Function for Like
    function handleLike(element, id) {
        google.script.run
            .withSuccessHandler(function(response) {
                if (response.success) {
                    const likeTextElement = element.querySelector('.like-count');
                    const likeIcon = element.querySelector('.like-icon');
                    
                    // อัพเดต UI
                    likeTextElement.textContent = `ถูกใจ (${response.newLikes})`;
                    likeIcon.classList.add('liked'); // เปลี่ยนสีไอคอน
                } else {
                    showCustomAlert(response.message, 'success');
                }
            })
            .withFailureHandler(function(error) {
                showCustomAlert("เกิดข้อผิดพลาดในการกดถูกใจ: " + error,'error');
            })
            .recordLike(id);
    }

    // Function for Like
// function handleLike(element, id) {
//     const likeIcon = element.querySelector('.like-icon');
    
//     // 1. [แอนิเมชัน] ลบคลาสแอนิเมชันเก่าออกก่อน (เพื่อให้แอนิเมชันสามารถเล่นซ้ำได้)
//     likeIcon.classList.remove('liked-animation');

//     google.script.run
//         .withSuccessHandler(function(response) {
//             if (response.success) {
//                 const likeTextElement = element.querySelector('.like-count');
                
//                 // อัพเดตจำนวน Like
//                 likeTextElement.textContent = `ถูกใจ (${response.newLikes})`;
                
//                 // 💡 การจัดการสถานะ Like/Unlike ที่สมบูรณ์
//                 // สมมติว่า Server (recordLike) ส่ง response.isLiked (true/false) กลับมา
//                 if (response.isLiked) {
//                     likeIcon.classList.add('liked'); // เปลี่ยนสีไอคอนเป็นสีแดง
                    
//                     // 2. [แอนิเมชัน] เพิ่มคลาสแอนิเมชันเมื่อกด Like สำเร็จ
//                     likeIcon.classList.add('liked-animation');
                    
//                     // 3. [แอนิเมชัน] ตั้งเวลาลบคลาสแอนิเมชันออก (0.45 วินาที)
//                     setTimeout(() => {
//                         likeIcon.classList.remove('liked-animation');
//                     }, 450); 
                    
//                 } else {
//                     // ถ้าเป็นการกด Unlike (เปลี่ยนสีไอคอนกลับเป็นสีเทา)
//                     likeIcon.classList.remove('liked');
//                 }
                
//             } else {
//                 showCustomAlert(response.message, 'error');
//             }
//         })
//         .withFailureHandler(function(error) {
//             showCustomAlert("เกิดข้อผิดพลาดในการกดถูกใจ: " + error,'error');
//         })
//         .recordLike(id);
// }

    /**
 * เปิด Modal แสดงความคิดเห็นและโหลดความคิดเห็นสำหรับโพสต์ที่ระบุ
 * @param {string} id - Firebase ID (string) ของคำคม
 * @param {string} quoteText - ข้อความคำคม
 */
function handleComment(id, quoteText) {
    // 1. ตรวจสอบและแสดง Modal
    
    const commentModal = document.getElementById('commentModal');
    if (commentModal) {
        // แนะนำให้ใช้ classList.add('active') และ CSS สำหรับการแสดงผล 
        // แทนการใช้ style.display เพื่อให้สามารถเพิ่ม Animation ได้
        // commentModal.classList.add('active'); 
        
        // แต่ถ้าใช้แบบเดิม:
        commentModal.style.display = 'block'; 
        
        // เพื่อป้องกันการ Scroll เมื่อ Modal เปิด
        document.body.classList.add('modal-open'); 
    }

    // 2. แสดงข้อความคำคมที่กำลังแสดงความคิดเห็น
    const modalQuoteText = document.getElementById('modalQuoteText');
    if (modalQuoteText) {
         // ใช้ quoteText ที่ถูก JSON.stringify() มาจาก createCardHTML
         modalQuoteText.textContent = `หัวข้อ: "${quoteText}"`; 
    }

    // 3. เก็บ ID ของโพสต์ปัจจุบันไว้ใน hidden input (ถ้ามี)
    const currentPostId = document.getElementById('currentPostId');
    if (currentPostId) {
        currentPostId.value = id;
    }

    if (isMobileDevice()) {
        document.getElementById('commentInput').focus();
    }

    // 4. โหลดความคิดเห็น (ต้องแน่ใจว่าฟังก์ชันนี้ถูกกำหนดไว้แล้ว)
    loadComments(id);
}

    // ฟังก์ชันช่วยจัดรูปแบบ Timestamp
function formatTimestamp(isoTimestamp) {
    if (!isoTimestamp) return 'ไม่ระบุเวลา';
    try {
        const date = new Date(isoTimestamp);
        // แสดงรูปแบบวันที่และเวลาที่คนไทยอ่านง่าย
        return date.toLocaleString('th-TH', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    } catch (e) {
        return 'Invalid Date';
    }
}


// ฟังก์ชันโหลด Comment จาก Apps Script (ปรับปรุง)
function loadComments(postId) {
    console.log('Attempting to load comments for Post ID:', postId); // Debug: ตรวจสอบ ID
    
    const commentList = document.getElementById('commentList');
    if (!commentList) {
        console.error('Element with ID "commentList" not found.');
        return;
    }
    
    commentList.innerHTML = '<p style="text-align: center; color: #888;">กำลังโหลดความเห็น...</p>';
    
    google.script.run
        .withSuccessHandler(function(comments) {
            commentList.innerHTML = ''; // เคลียร์ข้อความ "กำลังโหลด"
             console.log('load comments for Post ID:', comments); // Debug: ตรวจสอบ ID
            
            // 📌 ตรวจสอบความถูกต้องของข้อมูลที่ได้รับ
            if (!Array.isArray(comments) || comments.length === 0) {
                commentList.innerHTML = '<p style="color:#999; text-align: center;">ยังไม่มีความเห็น</p>';
                return;
            }
            
            comments.forEach(c => {
                const item = document.createElement('div');
                item.className = 'comment-item';
                
                // 📌 ใช้ฟังก์ชัน formatTimestamp ที่ปรับปรุงแล้ว
                const formattedTime = formatTimestamp(c.timestamp); 
                
                item.innerHTML = `
                    <div class="comment-author">ผู้ใช้ (TBD)</div>
                    <div class="comment-text">${c.text}</div> 
                    <small class="comment-time">(${formattedTime})</small>
                `;
                commentList.appendChild(item);
            });
        })
        .withFailureHandler(function(error) {
            console.error('Apps Script Error during comment load:', error);
            commentList.innerHTML = `<p style="color:red; text-align: center;">❌ โหลด Comment ไม่สำเร็จ: ${error}</p>`;
        })
        .getComments(postId);
}

    // จัดการการส่ง Comment ใหม่
    document.getElementById('newCommentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const postId = document.getElementById('currentPostId').value;
        const commentInput = document.getElementById('commentInput');
        const commentText = commentInput.value;
        
        if (!commentText.trim()) return;

        const commentSubmitBtn = document.getElementById('commentSubmitBtn');
        commentSubmitBtn.disabled = true;
        commentSubmitBtn.textContent = 'กำลังส่ง...';

        google.script.run
            .withSuccessHandler(function(response) {
                showCustomAlert(response.message, 'success');
                closeModal('commentModal')
                commentInput.value = ''; // ล้างช่อง
                loadComments(postId); // โหลด Comment ใหม่
                commentSubmitBtn.disabled = false;
                commentSubmitBtn.textContent = 'ส่งความเห็น';
            })
            .withFailureHandler(function(error) {
                showCustomAlert("เกิดข้อผิดพลาดในการส่งความเห็น: " + error,'error');
                commentSubmitBtn.disabled = false;
                commentSubmitBtn.textContent = 'ส่งความเห็น';
            })
            .saveComment(postId, commentText);
    });
    // --- CUSTOM ALERT FUNCTION ---

function showCustomAlert(message, type = 'success') {
    const alertBox = document.getElementById('customAlert');
    const alertMessage = document.getElementById('alertMessage');
    const alertIcon = document.getElementById('alertIcon');

    // ตั้งค่าข้อความและสไตล์
    alertMessage.textContent = message;
    alertBox.classList.remove('success', 'error');
    alertBox.classList.add(type);

    // กำหนด Icon
    if (type === 'success') {
        alertIcon.innerHTML = '✅';
    } else if (type === 'error') {
        alertIcon.innerHTML = '❌';
    } else {
        alertIcon.innerHTML = '🔔';
    }
    
    // แสดง Alert
    alertBox.classList.add('show');

    // ซ่อน Alert โดยอัตโนมัติหลังจาก 3 วินาที
    setTimeout(() => {
        alertBox.classList.remove('show');
    }, 3000);
}

// *** ฟังก์ชัน Custom Confirmation (ต้องสร้างเพิ่ม) ***
// Function to close the custom confirmation modal
function closeCustomConfirmation() {
    const backdrop = document.getElementById('confirmationBackdrop');
    if (backdrop) {
        backdrop.classList.remove('active');
    }
}

/**
 * แสดงกล่องยืนยันแบบ Custom UI (Vanilla JS)
 * @param {string} title - หัวข้อ
 * @param {string} message - ข้อความแจ้งเตือน
 * @param {function} onConfirm - Callback function เมื่อผู้ใช้กด "ตกลง"
 */
function showCustomConfirmation(title, message, onConfirm) {
    const backdrop = document.getElementById('confirmationBackdrop');
    const modal = document.getElementById('confirmationModal');
    
    if (!backdrop || !modal) {
        console.error("Custom Modal elements not found. Falling back to native confirm.");
        if (confirm(title + '\n <b>' + message +'</b>')) {
            onConfirm();
        }
        return; 
    }
    
    // 1. ค้นหา Elements ภายใน Modal
    const modalTitle = modal.querySelector('.modal-title');
    const modalBody = modal.querySelector('.modal-body p');
    const confirmBtn = modal.querySelector('#confirmActionButton'); 

    // 2. กำหนดข้อความ
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.textContent = message;

    // 3. กำหนด Action สำหรับปุ่ม "ตกลง"
    confirmBtn.onclick = null; 
    confirmBtn.onclick = function() {
        // ซ่อน Modal
        closeCustomConfirmation();
        // เรียก Callback Function
        onConfirm(); 
    };

    // 4. แสดง Modal
    backdrop.classList.add('active');
}

// ฟังก์ชันสำหรับแสดงขนาดหน้าจอ
function updateViewportSize() {
    // window.innerWidth/innerHeight คือขนาด Viewport (CSS Pixels)
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const debuggerElement = document.getElementById('viewport-debugger');
    if (debuggerElement) {
        // อัพเดตค่าใน HTML
        const spans = debuggerElement.querySelectorAll('span');
        if (spans.length >= 2) {
            spans[0].textContent = width;
            spans[1].textContent = height;
        }
    }
}

// 1. เรียกใช้ครั้งแรกเมื่อโหลดหน้า
updateViewportSize();

// 2. เรียกใช้เมื่อมีการปรับขนาดหน้าจอ (รวมถึงการหมุนหน้าจอมือถือ)
window.addEventListener('resize', updateViewportSize);

// 3. (Optional) เรียกใช้เมื่อมีการเลื่อน (เผื่อ Safari มีปัญหาในการอัพเดต)
window.addEventListener('scroll', updateViewportSize);

// *** ฟังก์ชัน showToast (ใช้สำหรับแจ้งเตือนสำเร็จ/ล้มเหลว) ***
// (ใช้โค้ด showToast เดิมของคุณ)

    // --- INITIALIZATION ---
    document.addEventListener('DOMContentLoaded', loadQuotes);

