import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'LL HANDLE THIS When you play this character, chosen opponent chooses and discards a card.
export default class ChipQuickThinker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '97_JAF',
            internalName: 'chip_quick thinker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I\'LL HANDLE THIS] When you play this character, chosen opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                choosingPlayer: RelativePlayer.Opponent,
                amount: 1,
            })),
        });
    }
}

