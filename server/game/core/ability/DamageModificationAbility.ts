import { DamageModificationSystem } from '../../gameSystems/DamageModificationSystem';
import { DamagePreventionScope } from '../Constants';
import type { IDamageModificationAbilityProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import type Game from '../Game';
import * as EnumHelpers from '../utils/EnumHelpers';
import ReplacementAbilityBase from './ReplacementAbilityBase';
import { registerState } from '../state/class-decorators';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export default class DamageModificationAbility extends ReplacementAbilityBase {
    public constructor(game: Game, card: Card, properties: IDamageModificationAbilityProps) {
        const { onlyIfYouDoEffect, damagePreventionScope = DamagePreventionScope.Both, ...otherProps } = properties;

        const when: Record<string, (event: any, context: any) => boolean> = {};
        if (damagePreventionScope === DamagePreventionScope.Dealt || damagePreventionScope === DamagePreventionScope.Both) {
            when.onDamageDealt = (event, context) => this.buildDamageModificationTrigger(event, context, properties);
        }
        if (damagePreventionScope === DamagePreventionScope.Put || damagePreventionScope === DamagePreventionScope.Both) {
            when.onPutDamageCounter = (event, context) => this.buildDamageModificationTrigger(event, context, properties);
        }

        super(game, card, properties, new DamageModificationSystem(otherProps), when);
    }

    private buildDamageModificationTrigger(event, context, properties: IDamageModificationAbilityProps): boolean {
        // If a cardModificationCondition is provided, this means the damage modification should apply to the card that meets that condition instead of context.source
        if (properties.shouldCardHaveDamageModification) {
            if (properties.shouldCardHaveDamageModification(event.card, context) === false) {
                return false;
            }
        } else if (event.card !== context.source) {
            return false;
        }

        if (properties.damageOfType && event.damageSource.type !== properties.damageOfType) {
            return false;
        }

        if (properties.onlyFromPlayer) {
            return EnumHelpers.asConcretePlayer(properties.onlyFromPlayer, context.source.controller) === event.damageSource.player;
        }

        return true;
    }
}
