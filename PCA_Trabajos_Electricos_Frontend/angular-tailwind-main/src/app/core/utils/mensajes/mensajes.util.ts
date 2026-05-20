import Swal from 'sweetalert2';

export const mensajeError = (mensaje: any) => {
  Swal.fire({
    customClass: {
      confirmButton: 'inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold leading-6 text-primary-foreground shadow transition duration-150 ease-in-out'
    },
    title: 'Error',
    text: mensaje,
    icon: 'error',
    confirmButtonText: 'Ok'
  });
};

export const mensajeCorrecto = (mensaje: any) => {
  Swal.fire({
    customClass: {
      confirmButton: 'inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold leading-6 text-primary-foreground shadow transition duration-150 ease-in-out'
    },
    title: 'Correcto',
    text: mensaje,
    icon: 'success',
    confirmButtonText: 'Ok'
  });
};

export const mensajeAdvertencia = (mensaje: any) => {
  Swal.fire({
    customClass: {
      confirmButton: 'inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold leading-6 text-primary-foreground shadow transition duration-150 ease-in-out'
    },
    title: 'Atención',
    text: mensaje,
    icon: 'warning',
    confirmButtonText: 'Ok'
  });
};
