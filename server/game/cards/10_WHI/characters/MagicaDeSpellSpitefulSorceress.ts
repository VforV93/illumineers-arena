import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MYSTICAL MANIPULATION Whenever you put a card under one of your characters or locations, you may move 1 damage counter from chosen character to chosen opposing character.

export default class MagicaDeSpellSpitefulSorceress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '52_WHI',
            internalName: 'magica de spell_spiteful sorceress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MYSTICAL MANIPULATION] Whenever you put a card under one of your characters or locations, you may move 1 damage counter from chosen character to chosen opposing character.',
            when: {
                onPutCardUnder: (event, context) =>
                    event.card.controller === context.source.owner &&
                    (event.card.isCharacter() || event.card.isLocation()),
            },
            // optional: true,
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}
