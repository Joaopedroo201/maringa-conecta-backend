import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotDto } from './dto/forgot.dto';
import { ResetDto } from './dto/reset.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login com e-mail e senha' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Token JWT',
    schema: { example: { access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' } }
  })
  @ApiUnauthorizedResponse({ description: 'Credenciais inválidas' })
  login(@Body() body: LoginDto) {
    return this.auth.login(body.email, body.senha);
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar usuário e criar perfil conforme tipo' })
  @ApiBody({ type: RegisterDto })
  @ApiOkResponse({
    schema: { example: { ok: true, message: 'Usuário e perfil criados. Faça login.' } }
  })
  @ApiBadRequestResponse({ description: 'E-mail já cadastrado ou validação' })
  register(@Body() body: RegisterDto) {
    return this.auth.register(body);
  }

  @Post('forgot')
  @ApiOperation({ summary: 'Solicitar redefinição de senha (gera token e loga URL no servidor)' })
  @ApiBody({ type: ForgotDto })
  @ApiOkResponse({
    schema: { example: { ok: true, message: 'Enviamos o link de redefinição (veja o log do servidor).' } }
  })
  forgot(@Body() body: ForgotDto, @Req() req: any) {
    const origin = req.headers.origin || 'http://localhost:5173';
    return this.auth.forgot(body, origin);
  }

  @Post('reset')
  @ApiOperation({ summary: 'Redefinir senha a partir do token' })
  @ApiBody({ type: ResetDto })
  @ApiOkResponse({ schema: { example: { ok: true, message: 'Senha alterada com sucesso.' } } })
  reset(@Body() body: ResetDto) {
    return this.auth.reset(body);
  }
}