import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MrSmeeEfficientCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_ARI',
            internalName: 'mr. smee_efficient captain',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PIPE UP THE CREW] Whenever you play an action that isn\'t a song, you may ready chosen Pirate character.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.player === context.source.owner &&
                    event.card.isAction() &&
                    !event.card.isSong()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate) && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.ready()
            }
        });
    }
}
