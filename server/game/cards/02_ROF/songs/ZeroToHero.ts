import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Count the number of characters you have in play. You pay that amount of less for the next character you play this turn.

export default class ZeroToHero extends SongCard {
    protected override getImplementationId () {
        return {
            id: '32_ROF',
            internalName: 'zero to hero',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Count the number of characters you have in play. You pay that amount less for the next character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect((context) => ({
                ongoingEffectDescription: 'pay less for the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: context.player.getPlayCharacters().length,
                }),
            })),
        });
    }
}
