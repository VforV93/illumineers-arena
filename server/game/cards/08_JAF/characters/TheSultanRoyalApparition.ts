import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COMMANDING PRESENCE Whenever one of your Illusion characters quests, exert chosen opposing character.
export default class TheSultanRoyalApparition extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '73_JAF',
            internalName: 'the sultan_royal apparition',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[COMMANDING PRESENCE] Whenever one of your Illusion characters quests, exert chosen opposing character.',
            when: {
                onQuest: (event, context) =>
                    event.card.owner === context.source.owner &&
                    event.card.hasSomeSubtype(Subtype.Illusion),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
