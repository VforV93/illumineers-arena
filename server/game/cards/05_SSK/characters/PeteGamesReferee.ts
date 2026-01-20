import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeteGamesReferee extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '195_SSK',
            internalName: 'pete_games referee'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BLOW THE WHISTLE] When you play this character, opponents can\'t play actions until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.opponent,
                effect: AbilityHelper.ongoingEffects.playerCannot({
                    cannot: AbilityRestriction.PlayAction
                })
            }))
        });
    }
}