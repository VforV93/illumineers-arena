import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GadgetHackwrenchBrilliantBosun extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '140_AZS',
            internalName: 'gadget hackwrench_brilliant bosun',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[MECHANICALLY SAVVY] While you have 3 or more items in play, you pay 1 less to play Inventor characters.',
            condition: (context) => context.player.getPlayItems().length >= 3,
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                match: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Inventor),
                amount: 1,
            }),
        });
    }
}
