import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { ICardWithExertProperty } from '../../../core/card/baseClasses/PlayableCard';


export default class JudyHoppsResourcefulRabbit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '15_AZS',
            internalName: 'judy hopps_resourceful rabbit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEED SOME HELP?] At the end of your turn, you may ready another chosen character of yours.',
            when: {
                onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid && (card as ICardWithExertProperty).exerted,
                immediateEffect: AbilityHelper.immediateEffects.ready()
            }
        });
    }
}
