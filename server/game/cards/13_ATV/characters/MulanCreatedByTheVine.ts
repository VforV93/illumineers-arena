import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Demolish\ Whenever you play this or another Floodborn character, you may banish chosen item.
// flavor_text: This replica is just as good in a fight as the original—no training necessary.

export default class MulanCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_ATV',
            internalName: 'mulan_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[Demolish]',
            text: 'Whenever you play this or another Floodborn character, you may banish chosen item.',
        });

        registrar.addWhenPlayedAbility({
            title: '[Demolish] When you play this character, you may banish chosen item.',
            hideFromPanel: true,
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });

        registrar.addTriggeredAbility({
            title: '[Demolish] Whenever you play another Floodborn character, you may banish chosen item.',
            hideFromPanel: true,
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn) &&
                    event.player === context.source.controller,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
