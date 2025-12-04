const translations = {
	ru: {
		topbar: {
			greeting: 'С возвращением',
			tagline: '',
			newTask: 'Новая задача',
			toggle: 'RU -> UZ',
			logout: 'Выйти',
			account: 'Аккаунт'
		},
		sidebar: {
			dashboard: 'Панель',
			tasks: 'Задачи',
			allTasks: 'Все задачи',
			newTask: 'Новая задача',
			overview: 'Обзор',
			companies: 'Компании',
			createCompany: 'Создать компанию',
			staff: 'Сотрудники',
			hrManagement: 'Управление кадрами',
			departments: 'Структура',
			generalChart: 'Общая таблица',
			projects: 'Проекты'
		},
		projects: {
			title: 'Проекты',
			create: 'Создать проект',
			empty: 'Проекты не найдены.',
			status: {
				active: 'Активен',
				completed: 'Завершен',
				on_hold: 'На паузе',
				cancelled: 'Отменен'
			},
			card: {
				responsible: 'Ответственный',
				deadline: 'Дедлайн',
				progress: 'Прогресс',
				milestones: 'Этапы',
				activeTasks: 'Активные задачи'
			},
			detail: {
				milestones: 'Этапы проекта',
				addMilestone: 'Добавить этап',
				editProject: 'Редактировать проект',
				deleteProject: 'Удалить проект'
			},
			milestone: {
				status: {
					pending: 'Не начат',
					in_progress: 'В процессе',
					completed: 'Завершен'
				},
				tasks: 'Связанные задачи',
				markDone: 'Отметить как завершенный',
				linkTasks: 'Привязать задачи'
			}
		},
		departments: {
			tabs: {
				departments: 'Отделы',
				positions: 'Должности',
				orgChart: 'Оргсхема'
			},
			addDepartment: 'Добавить отдел',
			addPosition: 'Добавить должность',
			editDepartment: 'Редактировать отдел',
			editPosition: 'Редактировать должность',
			departmentName: 'Название отдела',
			positionName: 'Название должности',
			selectDepartment: 'Выберите отдел',
			confirmDelete: 'Вы уверены, что хотите удалить?',
			emptyDepartments: 'Отделы не найдены',
			emptyPositions: 'Должности не найдены'
		},
		staff: {
			heading: 'Сотрудники',
			newStaff: 'Добавить сотрудника',
			table: {
				name: 'Имя Фамилия',
				department: 'Отдел',
				position: 'Должность',
				actions: 'Действия',
				edit: 'Редактировать',
				delete: 'Удалить'
			},
			roles: {
				company_admin: 'Администратор',
				manager: 'Менеджер',
				dept_head: 'Глава отдела',
				employee: 'Сотрудник'
			},
			empty: 'Сотрудники не найдены.'
		},
		staffForm: {
			createTitle: 'Добавить сотрудника',
			editTitle: 'Редактировать сотрудника',
			fields: {
				firstName: 'Имя',
				lastName: 'Фамилия',
				email: 'Email',
				phone: 'Телефон',
				role: 'Роль',
				password: 'Пароль',
				passwordHelp: 'Оставьте пустым, если не меняете'
			},
			save: 'Сохранить',
			saving: 'Сохранение...',
			cancel: 'Отмена'
		},
		dashboard: {
			cards: {
				inbox: 'Входящие',
				inProgress: 'В процессе',
				completed: 'Завершено',
				all: 'Все задачи'
			},
			recentTitle: 'Последние задачи',
			loading: 'Загрузка...',
			empty: 'Задач пока нет.'
		},
		tasks: {
			title: 'Задачи',
			board: 'Доска задач',
			filters: {
				all: 'Все статусы',
				pending: 'В ожидании',
				inProgress: 'В процессе',
				completed: 'Завершено'
			},
			create: 'Создать задачу',
			table: {
				title: 'Название',
				priority: 'Приоритет',
				status: 'Статус',
				due: 'Срок',
				actions: 'Действия',
				view: 'Просмотр',
				edit: 'Редактировать',
				delete: 'Удалить',
				accept: 'Принять'
			},
			empty: 'Задачи не найдены.',
			confirmDelete: 'Вы уверены, что хотите удалить эту задачу?',
			todo: 'Нужно сделать',
			doing: 'В процессе',
			done: 'Готово',
			sort: {
				label: 'Сортировка',
				priorityHigh: 'Приоритет (Высокий)',
				priorityLow: 'Приоритет (Низкий)',
				statusAZ: 'Статус (А-Я)',
				statusZA: 'Статус (Я-А)',
				dueEarliest: 'Срок (Сначала старые)',
				dueLatest: 'Срок (Сначала новые)'
			}
		},
		leaves: {
			request: 'Запросить отпуск',
			manage: 'Управление отпусками',
			pending: 'В ожидании',
			approved: 'Одобрено',
			rejected: 'Отклонено',
			type: 'Тип',
			startDate: 'Дата начала',
			endDate: 'Дата окончания',
			reason: 'Причина',
			submit: 'Отправить запрос',
			cancel: 'Отмена',
			modalTitle: 'Запрос на отпуск',
			banner: 'У вас есть {count} ожидающих запросов на отпуск.',
			types: {
				sick: 'Больничный',
				vacation: 'Отпуск',
				family: 'Семейные обстоятельства',
				one_day: 'Отгул'
			}
		},
		taskCard: {
			noDescription: 'Описание отсутствует.',
			priority: 'Приоритет',
			due: 'Срок',
			view: 'Подробнее ->',
			pendingAcceptance: 'Ожидает принятия',
			accept: 'Принять',
			reject: 'Отклонить',
			accepted: 'Принято',
			start: 'Начать',
			finish: 'Завершить'
		},
		createTask: {
			title: 'Название',
			createTitle: 'Создать задачу',
			editTitle: 'Редактировать задачу',
			save: 'Сохранить',
			description: 'Описание',
			priority: 'Приоритет',
			priorityOptions: {
				low: 'Низкий',
				normal: 'Обычный',
				high: 'Высокий',
				urgent: 'Срочный'
			},
			dueDate: 'Срок сдачи',
			assignUsers: 'Назначить пользователей',
			noUsers: 'Пользователи не найдены.',
			cancel: 'Отмена',
			create: 'Создать задачу',
			saving: 'Сохранение...'
		},
		taskDetail: {
			loading: 'Загрузка...',
			notFound: 'Задача не найдена',
			priority: 'Приоритет',
			due: 'Срок',
			assignments: 'Назначения',
			status: 'Статус',
			noAssignees: 'Исполнители не назначены.'
		},
		login: {
			subtitle: 'Войдите, чтобы управлять задачами',
			emailOrPhone: 'Email или Телефон',
			password: 'Пароль',
			signIn: 'Войти',
			signingIn: 'Вход...'
		},
		superadmin: {
			heading: 'Обзор супер-админа',
			tagline: '',
			stats: {
				total: 'Всего компаний',
				active: 'Активные компании',
				suspended: 'Приостановленные компании'
			},
			recentTitle: 'Последние компании',
			recentSubtitle: '',
			viewAll: 'Смотреть все',
			table: {
				name: 'Название',
				status: 'Статус',
				created: 'Создано',
				actions: 'Действия',
				manage: 'Управлять'
			},
			empty: 'Компании не найдены.'
		},
		companies: {
			heading: 'Компании',
			subheading: '',
			newCompany: 'Новая компания',
			table: {
				name: 'Название',
				status: 'Статус',
				admin: 'Администратор',
				users: 'Пользователи',
				stats: 'Статистика',
				created: 'Создано',
				actions: 'Действия',
				edit: 'Редактировать',
				suspend: 'Приостановить',
				activate: 'Активировать',
				noAdmin: 'Не назначен',
				viewStats: 'Смотреть'
			},
			empty: 'Компаний пока нет.'
		},
		companyStats: {
			title: 'Статистика компании',
			users: 'Пользователи',
			tasks: 'Задачи',
			activeUsers: 'Активные',
			inactiveUsers: 'Неактивные',
			totalUsers: 'Всего пользователей',
			totalTasks: 'Всего задач',
			byRole: 'По ролям',
			byStatus: 'По статусам',
			actions: 'Управление',
			editCompany: 'Редактировать компанию',
			suspendCompany: 'Приостановить компанию',
			activateCompany: 'Активировать компанию'
		},
		companyForm: {
			createTitle: 'Создать компанию',
			editTitle: 'Редактировать компанию',
			createDescription: 'Создайте нового арендатора с основными лимитами.',
			editDescription: 'Обновите настройки и статус компании.',
			fields: {
				name: 'Название компании',
				contactEmail: 'Контактный email',
				contactPhone: 'Контактный телефон',
				maxUsers: 'Максимум пользователей',
				active: 'Активна'
			},
			save: 'Сохранить компанию',
			saving: 'Сохранение...',
			cancel: 'Отмена',
			adminHeading: 'Администратор компании',
			adminDescription: 'Назначьте учетную запись company_admin для доступа в систему.',
			adminRequired: 'Заполните данные администратора компании.',
			adminPasswordRequired: 'Необходим временный пароль для нового администратора.',
			admin: {
				firstName: 'Имя',
				lastName: 'Фамилия',
				email: 'Email',
				phone: 'Телефон',
				password: 'Пароль',
				passwordPlaceholder: 'Новый пароль',
				passwordHelp: 'Оставьте пустым, чтобы не менять пароль.'
			}
		},
		statuses: {
			pending: 'В ожидании',
			accepted: 'Завершено',
			in_progress: 'В процессе',
			completed: 'Выполнено',
			rejected: 'Отклонена',
			cancelled: 'Отменена'
		},
		priorities: {
			low: 'Низкий',
			normal: 'Обычный',
			high: 'Высокий',
			urgent: 'Срочный'
		},
		common: {
			loading: 'Загрузка...',
			error: 'Ошибка',
			due: 'Срок',
			active: 'Активна',
			suspended: 'Приостановлена',
			confirmDelete: 'Вы уверены, что хотите удалить?',
			back: 'Назад',
			save: 'Сохранить',
			cancel: 'Отмена'
		},
		profile: {
			title: 'Профиль',
			updateSuccess: 'Профиль обновлен',
			fields: {
				firstName: 'Имя',
				lastName: 'Фамилия',
				email: 'Email',
				phone: 'Телефон',
				password: 'Новый пароль',
				passwordHelp: 'Оставьте пустым, если не меняете'
			},
			save: 'Сохранить изменения',
			saving: 'Сохранение...'
		},
		errors: {
			companyStopped: 'Ваша компания приостановлена администратором BI TASK'
		}
	},
	uz: {
		topbar: {
			greeting: 'Qaytganingizga xursandmiz',
			tagline: '',
			newTask: 'Yangi vazifa',
			toggle: 'UZ -> RU',
			logout: 'Chiqish',
			account: 'Profil'
		},
		sidebar: {
			dashboard: 'Boshqaruv paneli',
			tasks: 'Vazifalar',
			allTasks: 'Barcha vazifalar',
			newTask: 'Yangi vazifa',
			overview: "Umumiy ko'rinish",
			companies: 'Kompaniyalar',
			createCompany: 'Kompaniya yaratish',
			staff: 'Xodimlar',
			hrManagement: 'Kadrlar boshqaruvi',
			departments: "Tuzilma",
			generalChart: "Umumiy jadval",
			projects: 'Loyihalar'
		},
		projects: {
			title: 'Loyihalar',
			create: 'Loyiha yaratish',
			empty: 'Loyihalar topilmadi.',
			status: {
				active: 'Faol',
				completed: 'Tugallangan',
				on_hold: 'To\'xtatilgan',
				cancelled: 'Bekor qilingan'
			},
			card: {
				responsible: 'Mas\'ul',
				deadline: 'Muddat',
				progress: 'Jarayon',
				milestones: 'Bosqichlar',
				activeTasks: 'Faol vazifalar'
			},
			detail: {
				milestones: 'Loyiha bosqichlari',
				addMilestone: 'Bosqich qo\'shish',
				editProject: 'Loyihani tahrirlash',
				deleteProject: 'Loyihani o\'chirish'
			},
			milestone: {
				status: {
					pending: 'Boshlanmagan',
					in_progress: 'Jarayonda',
					completed: 'Tugallangan'
				},
				tasks: 'Bog\'langan vazifalar',
				markDone: 'Tugallangan',
				linkTasks: 'Vazifalarni bog\'lash'
			}
		},
		departments: {
			tabs: {
				departments: "Bo'limlar",
				positions: 'Lavozimlar',
				orgChart: 'Tuzilma'
			},
			addDepartment: "Bo'lim qo'shish",
			addPosition: "Lavozim qo'shish",
			editDepartment: "Bo'limni tahrirlash",
			editPosition: 'Lavozimni tahrirlash',
			departmentName: "Bo'lim nomi",
			positionName: 'Lavozim nomi',
			selectDepartment: "Bo'limni tanlang",
			confirmDelete: "O'chirishni tasdiqlaysizmi?",
			emptyDepartments: "Bo'limlar topilmadi",
			emptyPositions: 'Lavozimlar topilmadi'
		},
		staff: {
			heading: 'Xodimlar',
			newStaff: "Xodim qo'shish",
			table: {
				name: 'Ism Familiya',
				department: "Bo'lim",
				position: 'Lavozim',
				actions: 'Harakatlar',
				edit: 'Tahrirlash',
				delete: "O'chirish"
			},
			roles: {
				company_admin: 'Administrator',
				manager: 'Menejer',
				dept_head: "Bo'lim boshlig'i",
				employee: 'Xodim'
			},
			empty: 'Xodimlar topilmadi.'
		},
		staffForm: {
			createTitle: "Xodim qo'shish",
			editTitle: 'Xodimni tahrirlash',
			fields: {
				firstName: 'Ism',
				lastName: 'Familiya',
				email: 'Email',
				phone: 'Telefon',
				role: 'Rol',
				password: 'Parol',
				passwordHelp: "O'zgartirmaslik uchun bo'sh qoldiring"
			},
			save: 'Saqlash',
			saving: 'Saqlanmoqda...',
			cancel: 'Bekor qilish'
		},
		dashboard: {
			cards: {
				inbox: 'Kutilayotgan',
				inProgress: 'Jarayonda',
				completed: 'Tugallangan',
				all: 'Barcha vazifalar'
			},
			recentTitle: "So'nggi vazifalar",
			loading: 'Yuklanmoqda...',
			empty: "Hali vazifalar yo'q."
		},
		tasks: {
			title: 'Vazifalar',
			board: 'Vazifalar doskasi',
			filters: {
				all: 'Barcha statuslar',
				pending: 'Kutilmoqda',
				inProgress: 'Jarayonda',
				completed: 'Tugallandi'
			},
			create: 'Vazifa yaratish',
			table: {
				title: 'Sarlavha',
				priority: 'Muhimlik',
				status: 'Status',
				due: 'Muddat',
				actions: 'Harakatlar',
				view: "Ko'rish",
				edit: 'Tahrirlash',
				delete: "O'chirish",
				accept: 'Qabul qilish'
			},
			empty: 'Vazifalar topilmadi.',
			confirmDelete: "Ushbu vazifani o'chirishni tasdiqlaysizmi?",
			todo: 'Bajarish kerak',
			doing: 'Jarayonda',
			done: 'Bajarildi',
			sort: {
				label: 'Saralash',
				priorityHigh: 'Muhimlik (Yuqori)',
				priorityLow: 'Muhimlik (Past)',
				statusAZ: 'Status (A-Z)',
				statusZA: 'Status (Z-A)',
				dueEarliest: 'Muddat (Eski)',
				dueLatest: 'Muddat (Yangi)'
			}
		},
		leaves: {
			request: "Ta'til so'rash",
			manage: "Ta'tillarni boshqarish",
			pending: 'Kutilmoqda',
			approved: 'Tasdiqlandi',
			rejected: 'Rad etildi',
			type: 'Turi',
			startDate: 'Boshlanish sanasi',
			endDate: 'Tugash sanasi',
			reason: 'Sabab',
			submit: "So'rov yuborish",
			cancel: 'Bekor qilish',
			modalTitle: "Ta'til so'rovi",
			banner: "Sizda {count} ta kutilayotgan ta'til so'rovi mavjud.",
			types: {
				sick: 'Kasallik ta\'tili',
				vacation: 'Mehnat ta\'tili',
				family: 'Oilaviy sabablar',
				one_day: 'Bir kunlik ruxsat'
			}
		},
		taskCard: {
			noDescription: 'Tavsif mavjud emas.',
			priority: 'Muhimlik',
			due: 'Muddat',
			view: 'Batafsil ->',
			pendingAcceptance: 'Qabul qilinishi kutilmoqda',
			accept: 'Qabul qilish',
			reject: 'Rad etish',
			accepted: 'Qabul qilindi',
			start: 'Boshlash',
			finish: 'Tugatish'
		},
		createTask: {
			title: 'Sarlavha',
			createTitle: 'Vazifa yaratish',
			editTitle: 'Vazifani tahrirlash',
			save: 'Saqlash',
			description: 'Tavsif',
			priority: 'Muhimlik',
			priorityOptions: {
				low: 'Past',
				normal: "O'rta",
				high: 'Yuqori',
				urgent: 'Shoshilinch'
			},
			dueDate: 'Topshirish muddati',
			assignUsers: "Foydalanuvchilarni biriktirish",
			noUsers: 'Foydalanuvchilar topilmadi.',
			cancel: 'Bekor qilish',
			create: 'Vazifa yaratish',
			saving: 'Saqlanmoqda...'
		},
		taskDetail: {
			loading: 'Yuklanmoqda...',
			notFound: 'Vazifa topilmadi',
			priority: 'Muhimlik',
			due: 'Muddat',
			assignments: 'Biriktirishlar',
			status: 'Status',
			noAssignees: 'Ijrochilar belgilanmagan.'
		},
		login: {
			subtitle: 'Vazifalarni boshqarish uchun kiring',
			emailOrPhone: 'Email yoki Telefon',
			password: 'Parol',
			signIn: 'Kirish',
			signingIn: 'Kirilmoqda...'
		},
		superadmin: {
			heading: "Superadmin ko'rinishi",
			tagline: "",
			stats: {
				total: 'Jami kompaniyalar',
				active: 'Faol kompaniyalar',
				suspended: "To'xtatilgan kompaniyalar"
			},
			recentTitle: "So'nggi kompaniyalar",
			recentSubtitle: '',
			viewAll: "Hammasini ko'rish",
			table: {
				name: 'Nomi',
				status: 'Status',
				created: 'Yaratilgan',
				actions: 'Harakatlar',
				manage: 'Boshqarish'
			},
			empty: 'Kompaniyalar topilmadi.'
		},
		companies: {
			heading: 'Kompaniyalar',
			subheading: "",
			newCompany: 'Yangi kompaniya',
			table: {
				name: 'Nomi',
				status: 'Status',
				admin: 'Admin',
				users: 'Foydalanuvchilar',
				stats: 'Statistika',
				created: 'Yaratilgan',
				actions: 'Harakatlar',
				edit: 'Tahrirlash',
				suspend: "To'xtatish",
				activate: 'Faollashtirish',
				noAdmin: 'Hali tayinlanmagan',
				viewStats: "Ko'rish"
			},
			empty: 'Hali kompaniyalar yoq.'
		},
		companyStats: {
			title: 'Kompaniya statistikasi',
			users: 'Foydalanuvchilar',
			tasks: 'Vazifalar',
			activeUsers: 'Faol',
			inactiveUsers: 'Faol emas',
			totalUsers: 'Jami foydalanuvchilar',
			totalTasks: 'Jami vazifalar',
			byRole: 'Rollar bo\'yicha',
			byStatus: 'Statuslar bo\'yicha',
			actions: 'Boshqaruv',
			editCompany: 'Kompaniyani tahrirlash',
			suspendCompany: "Kompaniyani to'xtatish",
			activateCompany: 'Kompaniyani faollashtirish'
		},
		companyForm: {
			createTitle: 'Kompaniya yaratish',
			editTitle: 'Kompaniyani tahrirlash',
			createDescription: 'Yangi tenant uchun standart limitlarni belgilang.',
			editDescription: 'Kompaniya sozlamalari va statusini yangilang.',
			fields: {
				name: 'Kompaniya nomi',
				contactEmail: 'Kontakt email',
				contactPhone: 'Kontakt telefon',
				maxUsers: 'Maksimal foydalanuvchilar',
				active: 'Faol'
			},
			save: 'Kompaniyani saqlash',
			saving: 'Saqlanmoqda...',
			cancel: 'Bekor qilish',
			adminHeading: 'Kompaniya administratori',
			adminDescription: 'Company_admin akkauntini tayinlang.',
			adminRequired: 'Administrator maʼlumotlarini toʻldiring.',
			adminPasswordRequired: 'Yangi administrator uchun vaqtinchalik parol kiriting.',
			admin: {
				firstName: 'Ism',
				lastName: 'Familiya',
				email: 'Email',
				phone: 'Телефон',
				password: 'Parol',
				passwordPlaceholder: 'Yangi parol',
				passwordHelp: 'Parolni o‘zgartirmaslik uchun bo‘sh qoldiring.'
			}
		},
		statuses: {
			pending: 'Kutilmoqda',
			accepted: 'Tugallandi',
			in_progress: 'Jarayonda',
			completed: 'Bajarildi',
			rejected: 'Rad etilgan',
			cancelled: 'Bekor qilingan'
		},
		priorities: {
			low: 'Past',
			normal: "O'rta",
			high: 'Yuqori',
			urgent: 'Shoshilinch'
		},
		common: {
			loading: 'Yuklanmoqda...',
			error: 'Xatolik',
			due: 'Muddat',
			active: 'Faol',
			suspended: "To'xtatilgan",
			confirmDelete: "O'chirishni tasdiqlaysizmi?",
			back: 'Orqaga',
			save: 'Saqlash',
			cancel: 'Bekor qilish'
		},
		profile: {
			title: 'Profil',
			updateSuccess: 'Profil yangilandi',
			fields: {
				firstName: 'Ism',
				lastName: 'Familiya',
				email: 'Email',
				phone: 'Telefon',
				password: 'Yangi parol',
				passwordHelp: "O'zgartirmaslik uchun bo'sh qoldiring"
			},
			save: "O'zgarishlarni saqlash",
			saving: 'Saqlanmoqda...'
		},
		errors: {
			companyStopped: "Sizning kompaniyangiz BI TASK tomonidan to'xtatilgan"
		}
	}
};

export default translations;
